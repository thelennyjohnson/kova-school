import { draftFor, ensureDraft, quizSet } from '../ai/conceptQuestions';
import { aiEnabled } from '../ai/hybrid';
import { I, K, esc, toast } from '../core/dom';
import { rich } from '../core/math';
import { chainFor, daysText, lessonsToday, moduleDays, planWindow, unlocks, type PlanItem } from '../core/plan';
import { completeLesson, lessonsDone, mySubjects, nextLesson, passModule, planOf, remaining, subjectOf, trackDone } from '../core/progress';
import { defineAction, defineScreen, go } from '../core/router';
import { bump, S } from '../core/state';
import { concept, conceptsOf, TRACK_IDS, type TrackSubject } from '../data/concepts';
import { embedUrl, videoFor, watchUrl } from '../data/videos';
import { TRACKS } from '../data/curriculum';
import { lessonCount, lessonsFor, QUIZ } from '../data/lessons';
import type { Question } from '../data/types';
import { openQuiz } from './quiz';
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
    return `<div class="card course"><div class="cover">${I(t.icon)}</div><div class="bd"><h3>${t.title}</h3><small>${lvl} · ${mastered(s)} of ${n} modules understood</small><div class="pb"><i style="width:${p}%"></i></div><button class="btn sm" data-a="open-course" data-s="${s}">${started && mine.includes(s) ? 'Continue' : 'Start'}</button></div></div>`;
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
  return `${head}<div class="two"><div class="mcol"><h1 style="font-size:32px">${t.title}</h1><p class="mut">${t.blurb}</p>${placed ? '' : `<div class="card"><b>Get a plan that fits you</b><p class="mut">Take the placement check so KOVA can find your gaps. Until then you start at the beginning.</p><button class="btn sm" data-go="onb">Take placement</button></div>`}<div class="row"><span class="chip">${I('star', 'sm fill')} Level ${now.id ? concept(now.id)?.tier : 1}</span><span class="chip">This week</span>${nowS !== s ? `<span class="chip">${nowS} first</span>` : ''}</div><h2>${esc(name(now.id))}</h2>${moduleCard(now.id)}${S.mastery[now.id] === 'mastered' ? '' : `<div class="card"><b>Already know this?</b><p class="mut">Take the module check now. Pass it and KOVA skips ahead.</p><button class="btn sm ghost" data-a="test-out" data-c="${now.id}">Take the check now</button></div>`}<div class="card"><b>Today</b><p class="mut">About ${today} lesson${today === 1 ? '' : 's'} (${S.mins} min). Small steps every day beat long sessions.</p></div></div><div class="mcol"><div class="card"><h3>Up next</h3>${nextRows || '<p class="mut">Nothing else after this one.</p>'}${w.more ? `<small>${w.more} more module${w.more === 1 ? '' : 's'} after that. KOVA shows them when you get there.</small>` : ''}</div><div class="card"><h3>Why this plan</h3>${why}</div><div class="card"><h3>Your progress</h3><div class="pb"><i style="width:${pct(s)}%"></i></div><small>${mastered(s)} of ${conceptsOf(s).length} modules understood · ${remaining(s)} to go. Nothing is permanently locked. If you do not pass a check, review and try again.</small></div></div></div>`;
});

/* ---------- lesson ---------- */

const seen: Record<string, string[]> = {};
/** Video ids the learner tapped Play on: only then is anything loaded from YouTube. */
const playing = new Set<string>();
defineAction('play-video', (el) => { playing.add(el.dataset.v as string); go('lesson', S.li); });

function videoCard(id: string): string {
  const v = videoFor(id);
  if (!v) return '';
  const link = `<a class="btn sm ghost" href="${esc(v.searchUrl)}" target="_blank" rel="noopener noreferrer">${I('globe', 'sm')} Find ${esc(v.topic)} on ${v.channel}</a>`;
  const vids = v.videos.map((x) => playing.has(x.id)
    ? `<iframe title="${esc(x.title)}" src="${esc(embedUrl(x.id))}" style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px" loading="lazy" allow="encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
    : `<div class="row"><button class="btn sm" data-a="play-video" data-v="${esc(x.id)}">${I('play', 'sm')} Play: ${esc(x.title)}</button><a href="${esc(watchUrl(x.id))}" target="_blank" rel="noopener noreferrer"><small>Open on YouTube</small></a></div>`).join('');
  return `<div class="card stack" style="gap:8px"><h3>Watch: ${v.channel}</h3><small class="mut">${v.channel} teaches ${esc(v.level)}. It goes further than this lesson, so watch it after reading and use it as a second explanation. Opens YouTube; nothing loads from it until you tap.</small>${vids}${link}</div>`;
}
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
  const action = l.count
    ? `<button class="btn lg" data-a="lesson-quiz" data-n="${n}">Start ${l.kind === 'check' ? 'the module check' : l.kind} (${l.count} questions)</button>`
    : `<button class="btn lg" data-a="lesson-read" data-n="${n}">I’ve read this</button>`;
  const side = all.map((x) => `<div class="li">${I(x.n <= lessonsDone(id) ? 'check' : x.n === n ? 'play' : 'lock', 'sm')}<span>${x.n === n ? `<b>${esc(x.title)}</b>` : esc(x.title)}</span></div>`).join('');
  return `<div class="crumb"><button data-go="course">${esc(TRACKS[c.subject].title)}</button> / ${esc(c.name)}</div><h1 style="font-size:32px">${esc(l.title)}</h1><div class="two"><div class="mcol"><div class="row"><span class="chip">Lesson ${n} of ${all.length}</span><span class="chip">${esc(c.name)}</span>${chip}</div><div class="card stack" style="gap:10px">${body}</div>${l.kind === 'idea' || l.kind === 'example' ? videoCard(id) : ''}${action}<button class="btn ghost" data-a="explain-lesson" data-c="${id}">${I('search', 'sm')} Explain more</button><button class="btn ghost" data-go="tutor">${I('bot', 'sm')} Ask KOVA AI for help</button></div><div class="card"><h3>In this module</h3>${side}</div></div>`;
});

defineAction('lesson-read', (el) => {
  const id = S.cm, n = Number(el.dataset.n);
  const firstTime = n > lessonsDone(id);
  completeLesson(id, n);
  if (firstTime) { S.xp += 5; bump(); }
  toast(firstTime ? '+5 XP' : 'Saved');
  go('lesson', nextLesson(id));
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
      bump();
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
  return `<div class="crumb"><button data-go="menu">Home</button> / Certificate</div><div class="cert">${K()}<small>KOVA SCHOOL</small><h1>KOVA Certificate of Completion</h1><p class="mut">This certifies that</p><h2>Guest learner</h2><p class="mut">has completed, or shown they already understand, all ${n} modules of</p><h2>${t}</h2><small>${date}</small><small>A KOVA completion certificate, not an accredited qualification.</small></div>`;
});
