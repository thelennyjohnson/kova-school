import { draftFor, ensureDraft, quizSet } from '../ai/conceptQuestions';
import { aiEnabled } from '../ai/hybrid';
import { I, K, esc, toast } from '../core/dom';
import { rich } from '../core/math';
import { chainFor, daysText, lessonsToday, moduleDays, planWindow, unlocks, type PlanItem } from '../core/plan';
import { completeLesson, lessonsDone, mySubjects, nextLesson, passModule, planOf, remaining, subjectOf, trackDone } from '../core/progress';
import { defineAction, defineScreen, go } from '../core/router';
import { S } from '../core/state';
import { concept, conceptsOf, TRACK_IDS, type TrackSubject } from '../data/concepts';
import { embedUrl, watchUrl } from '../data/videos';
import { normalizeLocale } from '../core/languages';
import { fallbackUrl, resolveVideos, type Found } from '../data/videoSearch';
import { rateVideo, ratingStar, starsHtml } from '../data/videoRatings';
import { resourcesFor } from '../data/resources';
import { TRACKS } from '../data/curriculum';
import { lessonCount, lessonsFor, LESSON_TEST_PASS, QUIZ } from '../data/lessons';
import type { Question } from '../data/types';
import { openQuiz } from './quiz';
import { seedModuleChat } from './tutor';
import './explain';

const wrap = 'class="stack" style="margin:auto;max-width:560px;gap:16px"';
const name = (id: string): string => concept(id)?.name ?? id;
const mastered = (s: TrackSubject): number => conceptsOf(s).filter((c) => S.mastery[c.id] === 'mastered' || S.mastery[c.id] === 'inferred').length;
const pct = (s: TrackSubject): number => Math.round(mastered(s) / conceptsOf(s).length * 100);

defineAction('open-course', (el) => { S.sj = el.dataset.s as typeof S.sj; go('course'); });
defineAction('open-cert', (el) => { S.sj = el.dataset.s as typeof S.sj; go('cert'); });
defineAction('start-lesson', (el) => {
  const id = el.dataset.c as string;
  S.sj = subjectOf(id);
  S.cm = id;
  go('lesson', Number(el.dataset.n));
});
defineAction('resume', (el) => {
  const id = el.dataset.c as string;
  S.sj = subjectOf(id);
  S.cm = id;
  go('lesson', nextLesson(id));
});

/** What the placement and progress say about the learner, as names for the AI prompts. */
const ctx = (): { knows: string[]; struggles: string[] } => ({
  knows: Object.entries(S.mastery).filter(([, v]) => v === 'mastered').map(([k]) => name(k)),
  struggles: Object.entries(S.mastery).filter(([, v]) => v === 'gap' || v === 'shaky').map(([k]) => name(k)),
});

/* ---------- tracks ---------- */

defineScreen('tracks', () => {
  const mine = mySubjects();
  const cards = TRACK_IDS.map((s) => {
    const t = TRACKS[s], p = pct(s), n = conceptsOf(s).length;
    const started = Boolean(S.pl[s]) || p > 0 || conceptsOf(s).some((c) => (S.lp[c.id] ?? 0) > 0);
    const lvl = S.pl[s] ? `Level ${S.pl[s]?.level} of 4` : 'Not placed yet';
    return `<div class="card course" data-subject="${s.toLowerCase()}"><div class="cover">${I(t.icon)}</div><div class="bd"><h3>${t.title}</h3><small>${lvl} · ${mastered(s)} of ${n} modules understood</small><div class="pb"><i style="width:${p}%"></i></div><button class="btn sm" data-a="open-course" data-s="${s}">${started && mine.includes(s) ? 'Continue' : 'Start'}</button></div></div>`;
  }).join('');
  return `<h2>My learning tracks</h2><div class="grid3">${cards}<button class="card course" style="border-style:dashed;place-content:center;justify-items:center;min-height:210px;color:var(--g)" data-toast="Create-track flow arrives next">${I('plus', 'lg')}<b>Create new track</b></button></div>`;
});

/* ---------- course ---------- */

const WHY: Record<PlanItem['reason'], string> = {
  gap: 'The placement found this is where it gets hard for you.',
  shaky: 'You got this right only on an easier question, so it needs firming up.',
  prereq: 'You need this before the topics you found hard.',
  cross: 'Another subject you are studying needs this first.',
  next: 'This is the next step in the track.',
};

function moduleCard(id: string): string {
  const L = lessonCount(id), done = lessonsDone(id), cur = nextLesson(id);
  const draft = draftFor(id);
  const ls = lessonsFor(id, draft).map((l) => {
    const dn = l.n <= done, k = l.n === cur && !dn, locked = !dn && !k;
    return `<div class="mod ${k ? 'cur' : ''}"><span class="dot ${dn ? 'done' : k ? 'cur' : ''}">${I(dn ? 'check' : locked ? 'lock' : 'play', 'sm')}</span><div><b>Lesson ${l.n} · ${esc(l.title)}</b><br><small>${l.kind === 'check' ? `${I('target', 'sm')} Module check · pass ${l.pass} of ${l.count}` : l.count ? `${I('target', 'sm')} ${l.count} questions` : `${I('file', 'sm')} Reading`} · about 20 min</small></div>${locked ? '<small>Locked</small>' : `<button class="btn sm ${dn ? 'ghost' : ''}" data-a="start-lesson" data-c="${id}" data-n="${l.n}">${dn ? 'Review' : 'Start'}</button>`}</div>`;
  }).join('');
  return `<div class="syl">${ls}</div><small>${L} lessons · ${done} done · ${daysText(moduleDays(L, S.mins))} at ${S.mins} min a day</small>`;
}

defineScreen('course', () => {
  const s = S.sj as TrackSubject, t = TRACKS[s] ?? TRACKS.Mathematics;
  const plan = planOf(s), w = planWindow(plan);
  const placed = Boolean(S.pl[s]);
  const head = `<div class="crumb"><button data-go="tracks">Tracks</button> / ${t.title}</div>`;
  if (!w.now) {
    return `${head}<section ${wrap}><h2>Every module understood</h2><p class="mut">You have covered all ${conceptsOf(s).length} modules in ${t.title}.</p><button class="btn lg" data-a="open-cert" data-s="${s}">View certificate</button></section>`;
  }
  const now = w.now;
  const chain = chainFor(now.id, S.mastery);
  const why = `<p class="mut">${WHY[now.reason]}</p>${chain.length ? `<small>It builds on: ${chain.map((c) => `${esc(c.name)} ${c.ok ? '✓' : '✗'}`).join(', ')}</small>` : ''}${unlocks(now.id).length ? `<br><small>It opens up: ${unlocks(now.id).slice(0, 3).map((x) => esc(name(x))).join(', ')}</small>` : ''}`;
  const nextRows = w.next.map((x) => `<div class="li">${I('lock', 'sm')}<div><b>${esc(name(x.id))}</b><br><small>${lessonCount(x.id)} lessons · ${daysText(moduleDays(lessonCount(x.id), S.mins))}${x.subject !== s ? ` · ${x.subject}` : ''}</small></div></div>`).join('');
  const today = lessonsToday(S.mins);
  const nowS = subjectOf(now.id);
  const placeBox = placed
    ? `<div class="stack" style="align-items:stretch;gap:var(--s3)"><button class="btn lg" data-a="resume" data-c="${now.id}">Continue track</button>${S.cfm === 'retake' ? `<div class="warn"><span>Retaking placement removes your progress in ${esc(t.title)}. You start again from scratch.</span></div><div class="row"><button class="btn sm" style="background:var(--bad);box-shadow:0 4px 0 #9d2f2f;color:#fff" data-a="retake-go" data-s="${s}">Remove progress and retake</button><button class="btn ghost sm" data-a="retake-cancel">Keep my progress</button></div>` : `<button class="btn ghost" data-a="retake-ask">Retake placement</button>`}</div>`
    : `<div class="stack" style="align-items:stretch;gap:var(--s2)"><button class="btn lg" data-a="place-track" data-s="${s}">Take placement</button><small class="mut">KOVA finds your gaps so your plan fits you. Until then you start at the beginning.</small></div>`;
  return `${head}<div class="two"><div class="mcol"><h1 style="font-size:32px">${t.title}</h1><p class="mut">${t.blurb}</p>${placeBox}<div class="row"><span class="chip">${I('star', 'sm fill')} Level ${now.id ? concept(now.id)?.tier : 1}</span><span class="chip">This week</span>${nowS !== s ? `<span class="chip">${nowS} first</span>` : ''}</div><h2>${esc(name(now.id))}</h2>${moduleCard(now.id)}${S.mastery[now.id] === 'mastered' ? '' : `<div class="card"><b>Already know this?</b><p class="mut">Take the module check now. Pass it and KOVA skips ahead.</p><button class="btn sm ghost" data-a="test-out" data-c="${now.id}">Take the check now</button></div>`}<div class="card"><b>Today</b><p class="mut">About ${today} lesson${today === 1 ? '' : 's'} (${S.mins} min). Small steps every day beat long sessions.</p></div></div><div class="mcol"><div class="card"><h3>Up next</h3>${nextRows || '<p class="mut">Nothing else after this one.</p>'}${w.more ? `<small>${w.more} more module${w.more === 1 ? '' : 's'} after that. KOVA shows them when you get there.</small>` : ''}</div><div class="card"><h3>Why this plan</h3>${why}</div><div class="card"><h3>Your progress</h3><div class="pb"><i style="width:${pct(s)}%"></i></div><small>${mastered(s)} of ${conceptsOf(s).length} modules understood · ${remaining(s)} to go. Nothing is permanently locked. If you do not pass a check, review and try again.</small></div></div></div>`;
});

/* ---------- lesson ---------- */

const seen: Record<string, string[]> = {};
/**
 * Video first: every reading lesson opens with the module's first video (TLMaths when scripted, else the first
 * YouTube search result; see data/videoSearch.ts). Uncatalogued searches need VITE_YOUTUBE_API_KEY; without it the
 * learner gets a search link instead. Curated videos do not need an API key.
 */
const found: Record<string, Found[]> = {};
const pending = new Set<string>();
const vidAt: Record<string, number> = {};

function videoBlock(id: string): string {
  const locale = normalizeLocale(S.lang || 'en');
  const key = `${locale}:${id}`;
  const spec = { conceptId: id, topic: name(id), locale };
  const list = found[key];
  if (!list) {
    if (!pending.has(key)) {
      pending.add(key);
      void resolveVideos(spec).then((v) => {
        found[key] = v;
        pending.delete(key);
        if (S.r === 'lesson' && S.cm === id && normalizeLocale(S.lang || 'en') === locale) go('lesson', S.li);
      });
    }
    return `<div class="vid">${I('play')}<small>Finding a video…</small></div>`;
  }
  const search = fallbackUrl(spec);
  const n = list.length, i = ((vidAt[key] ?? 0) % Math.max(1, n) + n) % Math.max(1, n);
  const v = list[i];
  if (!v) return `<div class="vid">${I('play')}<small>No video loaded yet</small></div><div class="xb"><a class="btn sm ghost" href="${esc(search)}" target="_blank" rel="noopener noreferrer">${I('globe', 'sm')} Watch another video</a></div>`;
  return `<div class="xv"><div class="yt-frame" aria-busy="true"><div class="yt-skeleton" role="status"><span class="yt-spinner" aria-hidden="true"></span><span>Loading video…</span></div><iframe class="yt-player" title="${esc(v.title)}" src="${esc(embedUrl(v.id))}" loading="lazy" allow="encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><small class="mut">${esc(v.title)}${v.channel ? ` · ${esc(v.channel)}` : ''} · video ${i + 1} of ${n}</small>${starsHtml(v.id, 'Did this video help?')}<div class="xb">${n > 1 ? `<button class="btn sm ghost" data-a="vid-prev" data-c="${esc(id)}">${I('arrow', 'sm" style="transform:scaleX(-1)')} Previous</button>` : ''}<button class="btn sm" data-a="vid-next" data-c="${esc(id)}">${I('play', 'sm')} Watch another video</button><a class="btn sm ghost" href="${esc(watchUrl(v.id))}" target="_blank" rel="noopener noreferrer">Open on YouTube</a></div></div>`;
}

/** Star ratings save locally and update in place so the current video keeps playing. */
defineAction('vid-rate', (el) => {
  const n = Number(el.dataset.n);
  if (!rateVideo(el.dataset.v ?? '', n)) return;
  el.closest('.vr')?.querySelectorAll<HTMLElement>('.vs').forEach((b, k) => {
    b.classList.toggle('on', k < n);
    b.setAttribute('aria-pressed', String(k + 1 === n));
    b.innerHTML = ratingStar(k < n);
  });
});
defineAction('vid-next', (el) => { const id = el.dataset.c as string, key = `${normalizeLocale(S.lang || 'en')}:${id}`; vidAt[key] = (vidAt[key] ?? 0) + 1; go('lesson', S.li); });
defineAction('vid-prev', (el) => { const id = el.dataset.c as string, key = `${normalizeLocale(S.lang || 'en')}:${id}`; vidAt[key] = (vidAt[key] ?? 0) - 1; go('lesson', S.li); });

/** Drop-down cards (Resources, In this module): closed by default, open state survives a redraw. */
const openBoxes = new Set<string>();
const drop = (k: string, title: string, inner: string): string => {
  const o = openBoxes.has(k);
  return `<details class="card" data-k="${k}"${o ? ' open' : ''} style="padding:0"><summary style="display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;padding:var(--s4)"><h3 style="margin:0">${title}</h3><span class="chv" style="display:inline-flex;transition:transform .2s;transform:rotate(${o ? -90 : 90}deg)">${I('arrow')}</span></summary><div class="stack" style="gap:10px;padding:0 var(--s4) var(--s4)">${inner}</div></details>`;
};
document.addEventListener('toggle', (e) => {
  const d = e.target as HTMLElement;
  if (!(d instanceof HTMLDetailsElement) || !d.dataset.k) return;
  if (d.open) openBoxes.add(d.dataset.k); else openBoxes.delete(d.dataset.k);
  const c = d.querySelector<HTMLElement>('.chv'); if (c) c.style.transform = `rotate(${d.open ? -90 : 90}deg)`;
}, true);

/** Modules the learner chose to test out of: their check lesson may be opened before the earlier lessons. */
const testOut = new Set<string>();

defineAction('test-out', (el) => {
  const id = el.dataset.c as string;
  testOut.add(id);
  S.sj = subjectOf(id);
  S.cm = id;
  go('lesson', lessonCount(id));
});

defineScreen('lesson', () => {
  const id = S.cm, c = concept(id);
  if (!c) return `<section ${wrap}><h2>Pick a lesson to start</h2><button class="btn lg" data-go="course">Back to the course</button></section>`;
  const draft = draftFor(id);
  const all = lessonsFor(id, draft);
  const cur = nextLesson(id);
  const n = testOut.has(id) && S.li === all.length ? all.length : Math.max(1, Math.min(S.li, cur, all.length));
  const l = all[n - 1];
  if (!l) return '';
  // AI wording is added when it arrives; the offline text is always there first.
  if (!draft && aiEnabled() && (l.kind === 'idea' || l.kind === 'example')) {
    void ensureDraft(id, ctx()).then((d) => { if (d && S.r === 'lesson' && S.cm === id) go('lesson', n); });
  }
  const body = l.body.map((p) => `<p>${rich(p)}</p>`).join('');
  const chip = draft && (l.kind === 'idea' || l.kind === 'example') ? `<span class="chip">${I('bot', 'sm')} Extra wording by AI, checked by KOVA</span>` : '';
  const reading = !l.count;
  const passed = n <= lessonsDone(id);
  const last = n === all.length;
  const action = reading
    ? `<button class="btn lg" data-a="lesson-test" data-n="${n}">${I('target', 'sm')} Test me on this</button>`
    : `<button class="btn lg" data-a="lesson-quiz" data-n="${n}">Start ${l.kind === 'check' ? 'the module check' : l.kind} (${l.count} questions)</button>`;
  const nextLabel = last ? 'Next module' : 'Next lesson';
  const lockNote = reading ? `Get ${LESSON_TEST_PASS} out of ${QUIZ.lesson.count} on the test to unlock.` : l.kind === 'check' ? `Pass the module check (${l.pass} of ${l.count}) to unlock.` : `Pass this quiz (${l.pass} of ${l.count}) to unlock.`;
  const next = passed
    ? `<button class="btn lg" data-a="lesson-next" data-n="${n}">${nextLabel} ${I('arrow', 'sm')}</button>`
    : `<button class="btn lg" aria-disabled="true" style="background:var(--line);color:var(--mut);box-shadow:none;cursor:not-allowed" data-a="lesson-next" data-n="${n}">${I('lock', 'sm')} ${nextLabel}</button><small class="mut">${lockNote}</small>`;
  const side = all.map((x) => `<div class="li">${I(x.n <= lessonsDone(id) ? 'check' : x.n === n ? 'play' : 'lock', 'sm')}<span>${x.n === n ? `<b>${esc(x.title)}</b>` : esc(x.title)}</span></div>`).join('');
  const res = resourcesFor(id).map((r) => `<a class="xl" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${I('globe', 'sm')}<span>${esc(r.title)}${r.by ? ` <small class="mut">· ${esc(r.by)}</small>` : ''}</span></a>`).join('');
  const resCard = drop('res', 'Resources', `${body}${res}`);
  return `<div class="crumb"><button data-go="course">${esc(TRACKS[c.subject].title)}</button> / ${esc(c.name)}</div><h1 style="font-size:32px">${esc(l.title)}</h1><div class="two"><div class="mcol"><div class="row"><span class="chip">Lesson ${n} of ${all.length}</span><span class="chip">${esc(c.name)}</span>${chip}</div>${reading ? videoBlock(id) : `<div class="card stack" style="gap:10px">${body}</div>`}${action}<button class="btn ghost" data-a="lesson-ask" data-c="${id}">${I('bot', 'sm')} Ask KOVA to explain</button>${next}</div><div class="mcol">${reading ? resCard : ''}${drop('mod', 'In this module', side)}</div></div>`;
});

/** "Test me on this": five questions on the module; all five must be right to move on. */
defineAction('lesson-test', (el) => {
  const id = S.cm, n = Number(el.dataset.n);
  const l = lessonsFor(id)[n - 1];
  if (!l) return;
  const key = `${id}:lesson`;
  openQuiz({
    title: `Test: ${l.title}`,
    pass: LESSON_TEST_PASS,
    make: (): Question[] => {
      const qs = quizSet(id, 'lesson', seen[key] ?? []);
      seen[key] = [...(seen[key] ?? []), ...qs.map((q) => q.id)].slice(-30);
      return qs;
    },
    onFinish: ({ pass, score, total }) => {
      if (!pass) {
        S.aw.fails[id] = (S.aw.fails[id] ?? 0) + 1;
        return { note: `You got ${score} of ${total}. You need ${LESSON_TEST_PASS} of ${total} to move on. Read the lesson again, then retake the test.`, retryLabel: 'Retake lesson' };
      }
      const firstTime = n > lessonsDone(id);
      completeLesson(id, n);
      if (firstTime) S.xp += 5;
      return { xp: firstTime ? 5 : 0, note: `You got ${score} of ${total}. The next lesson is unlocked.` };
    },
    onRetry: () => go('lesson', n),
    onContinue: () => go('lesson', nextLesson(id)),
  });
});

/** One help button: opens KOVA AI with this module as the topic (explanations, videos and questions all live there). */
defineAction('lesson-ask', (el) => {
  const id = el.dataset.c as string, c = concept(id);
  if (c) seedModuleChat(id, c.name, c.idea); else go('tutor');
});

/** Next is only live once the lesson is passed; a locked tap explains why. */
defineAction('lesson-next', (el) => {
  const id = S.cm, n = Number(el.dataset.n);
  if (n > lessonsDone(id)) { toast(`Pass the test first: ${LESSON_TEST_PASS} out of ${QUIZ.lesson.count}`); return; }
  const total = lessonCount(id);
  if (n >= total) go('course'); else go('lesson', n + 1);
});

defineAction('lesson-quiz', (el) => {
  const id = S.cm, n = Number(el.dataset.n);
  const l = lessonsFor(id)[n - 1];
  if (!l || !l.count || (l.kind !== 'practice' && l.kind !== 'review' && l.kind !== 'check')) return;
  const kind = l.kind;
  const key = `${id}:${kind}`;
  const spec = QUIZ[kind];
  openQuiz({
    title: l.kind === 'check' ? 'Module check' : l.title,
    pass: spec.pass,
    resultSound: kind === 'check' ? 'module' : undefined,
    make: (): Question[] => {
      const qs = quizSet(id, kind, seen[key] ?? []);
      seen[key] = [...(seen[key] ?? []), ...qs.map((q) => q.id)].slice(-30);
      return qs;
    },
    onFinish: ({ pass, score, total }) => {
      const failKey = id;
      if (!pass) {
        S.aw.fails[failKey] = (S.aw.fails[failKey] ?? 0) + 1;
        return { note: kind === 'check' ? 'Review the lessons, then try the check again. Nothing is locked.' : 'Read the explanations, then try again.' };
      }
      const firstTime = n > lessonsDone(id);
      completeLesson(id, n);
      if (kind === 'check') {
        const gained = passModule(id);
        if (S.aw.fails[failKey]) { S.aw.comeback++; S.aw.fails[failKey] = 0; }
        if (gained) S.xp += 50;
        const nx = planOf(subjectOf(id))[0];
        return { xp: gained ? 50 : 0, note: nx ? `You passed ${score} of ${total}. Next module: ${name(nx.id)}.` : `You passed ${score} of ${total}. Track complete.` };
      }
      if (firstTime) S.xp += 10;
      return { xp: firstTime ? 10 : 0, note: `You passed ${score} of ${total}. Next lesson unlocked.` };
    },
    onContinue: () => go(l.kind === 'check' ? 'course' : 'lesson', l.kind === 'check' ? undefined : nextLesson(id)),
  });
});

/* ---------- certificate ---------- */

defineScreen('cert', () => {
  const s = S.sj as TrackSubject, t = TRACKS[s]?.title ?? s, n = conceptsOf(s).length, lf = remaining(s);
  if (!trackDone(s)) return `<section ${wrap}><h2>Certificate</h2><p class="mut">${lf} more module${lf > 1 ? 's' : ''} to finish before your certificate is ready.</p><button class="btn" data-go="menu">Back to home</button></section>`;
  const date = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  return `<div class="crumb"><button data-go="menu">Home</button> / Certificate</div><div class="cert">${K()}<small>KOVA SCHOOL</small><h1>KOVA Certificate of Completion</h1><p class="mut">This certifies that</p><h2>${esc(S.prof.name || 'Guest learner')}</h2><p class="mut">has completed, or shown they already understand, all ${n} modules of</p><h2>${t}</h2><small>${date}</small><small>A KOVA completion certificate, not an accredited qualification.</small></div>`;
});
