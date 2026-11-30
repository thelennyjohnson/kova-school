import { pickConceptQuestion, topUp } from '../ai/conceptQuestions';
import { hint as aiHint } from '../ai/hybrid';
import { I, K, esc } from '../core/dom';
import { avatarSvg } from '../core/avatar';
import { rich, qLen } from '../core/math';
import { checkAwards } from '../core/awards';
import { MAX_Q, MIN_Q, accuracy, asked, canSkip, confidence, isDone, newDiag, nextProbe, record, summarize, type Diag, type Placement, type Probe } from '../core/diagnose';
import { buildPlan, chainFor, daysText, MINUTE_CHOICES, moduleDays, planWindow } from '../core/plan';
import { applyPlacement, nextLesson } from '../core/progress';
import { confirmLeave, homeRoute, isReturning, PLACEMENT_LEAVE } from '../core/leave';
import { defineAction, defineScreen, go, onRender, render } from '../core/router';
import { explainButton, setExplain } from './explain';
import { footer, startFooter } from './footer';
import { S } from '../core/state';
import { playSfx } from '../core/sfx';
import { concept, conceptsOf, TRACK_IDS, type TrackSubject } from '../data/concepts';
import { TRACKS } from '../data/curriculum';
import { lessonCount } from '../data/lessons';
import type { Question, Subject } from '../data/types';

/** Subjects offered as chips (the ones with a learning track). "Let KOVA choose" places all of them. */
const CHIPS: readonly TrackSubject[] = TRACK_IDS;

const wrap = 'class="stack" style="margin:auto;max-width:560px;gap:16px"';

const sel = (k: 'country' | 'level' | 'year' | 'exam', o: string[]): string =>
  `<label>${k[0]?.toUpperCase()}${k.slice(1)}<select data-change="setf" data-k="${k}">${o.map((x) => `<option ${S.f[k] === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`;

/* ---------- onboarding (onb) ---------- */

defineScreen('onb', () => {
  const g = S.goal;
  const head = `<section ${wrap}><div class="pb"><i style="width:${S.ob ? 66 : 33}%"></i></div>`;
  if (S.ob === 0) {
    const goals = [['personal', 'user', 'Personal learning', 'Pick topics you are curious about'], ['school', 'school', 'School learning', 'Follow your class and curriculum'], ['exam', 'target', 'Exam preparation', 'WAEC, NECO and JAMB examples']] as const;
    return `${head}<h2>What brings you to KOVA?</h2><div class="opts">${goals.map(([k, i, t, d]) => `<button class="pick ${g === k ? 'on' : ''}" data-a="goal" data-k="${k}">${i === 'user' ? `<span class="pma">${avatarSvg(S.prof.av || 1)}</span>` : I(i, 'lg')}<span><b>${t}</b><br><small>${d}</small></span></button>`).join('')}</div><button class="btn lg" ${g ? '' : 'disabled'} data-a="ob-next">Continue</button></section>`;
  }
  const title = g === 'personal' ? 'Choose your subjects' : g === 'school' ? 'Tell us about your school' : 'Set up your exam';
  const form = g === 'school'
    ? `<div class="form">${sel('country', ['Nigeria', 'Ghana', 'Kenya'])}${sel('level', ['Primary', 'Junior secondary', 'Senior secondary'])}${sel('year', ['Primary 5', 'Primary 6', 'JSS 1', 'JSS 2', 'JSS 3', 'SS 1', 'SS 2', 'SS 3'])}<small>Curriculum: Nigerian National Curriculum (sample). Coverage is limited and not official.</small></div>`
    : g === 'exam'
      ? `<div class="form">${sel('exam', ['WAEC', 'NECO', 'JAMB'])}<label>Target date (optional)<input type="date" value="${esc(S.f.date)}" data-change="setdate"></label><small>KOVA does not reproduce official exam papers.</small></div>`
      : '';
  const chips = CHIPS.map((s) => `<button class="pick ${S.subj.includes(s) ? 'on' : ''}" style="padding:8px 16px;font-size:15px" data-a="tog" data-s="${s}">${s}</button>`).join('');
  const ready = S.auto || S.subj.length > 0;
  const mins = `<div class="form"><b>How long can you study each day?</b><div class="chips" role="group" aria-label="Study minutes per day">${MINUTE_CHOICES.map((m) => `<button class="pick ${S.mins === m ? 'on' : ''}" style="padding:8px 16px;font-size:15px" data-a="set-mins" data-n="${m}">${m} min</button>`).join('')}</div><small>KOVA sets each module to about a week at this pace. You can change it any time.</small></div>`;
  return `${head}<h2>${title}</h2>${form}<div class="chips">${chips}</div><button class="btn ghost" data-a="auto">${I('bulb', 'sm')} Let KOVA choose for me${S.auto ? ' (selected)' : ''}</button><small>Mathematics, Physics and English are ready. KOVA checks each subject you pick, one at a time, with up to ${MAX_Q} questions that get harder as you get things right.</small>${mins}<button class="btn lg" ${ready ? '' : 'disabled'} data-a="start-placement">Continue to placement</button></section>`;
});

defineAction('goal', (el) => { S.goal = el.dataset.k as typeof S.goal; render(); });
defineAction('ob-next', () => { S.ob = 1; render(); });
defineAction('tog', (el) => {
  const s = el.dataset.s as Subject;
  S.auto = 0;
  S.subj = S.subj.includes(s) ? S.subj.filter((x) => x !== s) : [...S.subj, s];
  render();
});
defineAction('set-mins', (el) => { S.mins = Number(el.dataset.n); render(); });
defineAction('auto', () => { S.auto = 1; S.subj = []; render(); });
defineAction('setf', (el) => {
  const k = el.dataset.k as 'country' | 'level' | 'year' | 'exam';
  S.f[k] = (el as HTMLSelectElement).value;
});
defineAction('setdate', (el) => { S.f.date = (el as HTMLInputElement).value; });

/* ---------- placement run (module state, not persisted) ---------- */

interface Run {
  queue: TrackSubject[];
  idx: number;
  diag: Diag;
  probe: Probe | null;
  cur: Question | null;
  /** The option picked, or IDK when the learner chose "I don't know yet". */
  pick: string | null;
  /** Diagnosis before the current answer, so changing a pick replaces rather than double-counts it. */
  baseline: Diag | null;
  hintText: string | null;
  hintLoading: boolean;
  hintUsed: boolean;
  used: string[];
  /** Showing the "less accurate" warning after Skip. */
  warn: boolean;
  results: Placement[];
}

const IDK = '\u0000idk';
const PLACEMENT_HINT_WAIT_MS = 60_000;
const PLACEMENT_HINT_WINDOW_MS = 5_000;
let run: Run | null = null;
let placementHintTimer: number | null = null;
let placementHintWindowTimer: number | null = null;

function clearPlacementHintTimers(): void {
  if (placementHintTimer !== null) { clearTimeout(placementHintTimer); placementHintTimer = null; }
  if (placementHintWindowTimer !== null) { clearTimeout(placementHintWindowTimer); placementHintWindowTimer = null; }
  const button = document.getElementById('pl-hint');
  if (button) { button.hidden = true; button.classList.remove('wiggle'); }
}

function schedulePlacementHint(r: Run, q: Question): void {
  clearPlacementHintTimers();
  if (r.hintUsed || r.pick !== null) return;
  placementHintTimer = window.setTimeout(() => {
    if (run !== r || r.cur !== q || r.pick !== null || r.hintUsed) return;
    const button = document.getElementById('pl-hint');
    if (!button) return;
    button.hidden = false;
    button.classList.add('wiggle');
    placementHintWindowTimer = window.setTimeout(() => {
      if (run !== r || r.cur !== q || r.pick !== null || r.hintUsed) return;
      button.hidden = true;
      button.classList.remove('wiggle');
      placementHintTimer = null;
      placementHintWindowTimer = null;
      schedulePlacementHint(r, q);
    }, PLACEMENT_HINT_WINDOW_MS);
  }, PLACEMENT_HINT_WAIT_MS);
}

function cloneDiag(d: Diag): Diag {
  return { ...d, status: { ...d.status }, log: d.log.map((e) => ({ ...e })), pending: d.pending ? { ...d.pending } : null };
}

const queueFromChoice = (): TrackSubject[] => (S.auto ? [...TRACK_IDS] : TRACK_IDS.filter((s) => S.subj.includes(s)));
const subjectNow = (r: Run): TrackSubject => r.queue[r.idx] as TrackSubject;

/** What the placement knows so far, as concept names, for the AI prompts. */
function ctxOf(d: Diag): { knows: string[]; struggles: string[] } {
  const name = (id: string): string => concept(id)?.name ?? id;
  return {
    knows: d.ids.filter((id) => d.status[id] === 'mastered').map(name),
    struggles: d.ids.filter((id) => d.status[id] === 'gap' || d.status[id] === 'shaky').map(name),
  };
}

/** Pick the next probe from the live diagnosis and show its question (or finish). */
function advance(): void {
  const r = run as Run;
  clearPlacementHintTimers();
  r.pick = null;
  r.cur = null;
  r.hintText = null;
  r.hintLoading = false;
  r.hintUsed = false;
  r.probe = nextProbe(r.diag);
  if (!r.probe) { finishSubject(false); return; }
  const q = pickConceptQuestion(r.probe.concept, r.probe.diff, r.used);
  if (!q) { finishSubject(false); return; }
  r.cur = q;
  r.baseline = cloneDiag(r.diag);
  const c = concept(r.probe.concept);
  // Background only: more AI questions for this idea, tuned to what the learner has shown so far.
  if (c) void topUp(c, r.probe.diff, ctxOf(r.diag));
  render();
  schedulePlacementHint(r, q);
}

function beginSubject(): void {
  const r = run as Run;
  r.diag = newDiag(subjectNow(r));
  r.used = [];
  r.warn = false;
  go('place');
  advance();
}

function finishSubject(skipped: boolean): void {
  clearPlacementHintTimers();
  const r = run as Run;
  const result = summarize(r.diag, skipped);
  r.results = [...r.results.filter((x) => x.subject !== result.subject), result];
  r.warn = false;
  go('res');
}

function startPlacement(queue: TrackSubject[]): void {
  if (!queue.length) return;
  clearPlacementHintTimers();
  run = { queue, idx: 0, diag: newDiag(queue[0] as TrackSubject), probe: null, cur: null, pick: null, baseline: null, hintText: null, hintLoading: false, hintUsed: false, used: [], warn: false, results: [] };
  beginSubject();
}

defineAction('start-placement', () => startPlacement(queueFromChoice()));

/** Placement for one track, straight from its course page (no questions about goals again). */
defineAction('place-track', (el) => {
  const s = el.dataset.s as TrackSubject;
  if (!TRACK_IDS.includes(s)) return;
  S.subj = [...new Set([...S.subj, s])];
  S.auto = 0;
  startPlacement([s]);
});
defineAction('retake-ask', () => { S.cfm = 'retake'; render(); });
defineAction('retake-cancel', () => { S.cfm = ''; render(); });
/** Confirmed: remove this track's progress, then place again from scratch. */
defineAction('retake-go', (el) => {
  const s = el.dataset.s as TrackSubject;
  if (!TRACK_IDS.includes(s)) return;
  const ids = conceptsOf(s).map((c) => c.id);
  delete S.pl[s];
  for (const id of ids) { delete S.mastery[id]; delete S.lp[id]; delete S.aw.fails[id]; }
  S.aw.passed = S.aw.passed.filter((x) => !ids.includes(String(x)));
  S.cfm = '';
  S.subj = [...new Set([...S.subj, s])];
  S.auto = 0;
  startPlacement([s]);
});

function answer(pick: string): void {
  const r = run;
  if (!r || !r.cur || !r.probe || !r.baseline || r.pick === pick) return;
  clearPlacementHintTimers();
  const idk = pick === IDK;
  r.diag = cloneDiag(r.baseline);
  record(r.diag, r.probe, !idk && pick === r.cur.answer, idk);
  setExplain({ title: r.cur.topic, conceptId: r.cur.concept, q: r.cur, picked: idk ? '' : pick, ok: !idk && pick === r.cur.answer });
  if (!r.used.includes(r.cur.id)) r.used.push(r.cur.id);
  r.pick = pick;
  if (!idk) playSfx(pick === r.cur.answer ? 'answer-correct' : 'answer-wrong');
  render();
}

async function revealPlacementHint(): Promise<void> {
  const r = run, q = r?.cur, button = document.getElementById('pl-hint');
  if (!r || !q || r.pick !== null || r.hintUsed || !button || button.hidden || !button.classList.contains('wiggle')) return;
  clearPlacementHintTimers();
  r.hintUsed = true;
  r.hintLoading = true;
  r.hintText = null;
  render();
  const result = await aiHint(q);
  if (run !== r || r.cur !== q) return;
  const fallback = (r.probe ? concept(r.probe.concept)?.idea : '') || `Think about the key idea in ${q.topic}.`;
  r.hintText = (result.text?.trim() || fallback).split(/\s+/).slice(0, 25).join(' ');
  r.hintLoading = false;
  render();
}

defineAction('pl-pick', (el) => {
  const o = run?.cur?.options?.[Number(el.dataset.i)];
  if (o !== undefined) answer(o);
});
defineAction('pl-idk', () => answer(IDK));
defineAction('pl-hint', () => { void revealPlacementHint(); });
defineAction('pl-next', () => {
  const r = run;
  if (!r || r.pick === null) return;
  if (isDone(r.diag)) finishSubject(false);
  else advance();
});
defineAction('pl-skip', () => {
  const r = run;
  if (!r || !canSkip(r.diag)) return;
  if (accuracy(r.diag) !== 'high' && !r.warn) { clearPlacementHintTimers(); r.warn = true; render(); return; }
  finishSubject(true);
});
defineAction('pl-keep', () => { if (run) { run.warn = false; render(); if (run.cur) schedulePlacementHint(run, run.cur); } });
defineAction('pl-skip-anyway', () => { if (run) finishSubject(true); });
/** From the results: carry on with the same diagnosis to improve accuracy. */
defineAction('pl-more', () => {
  const r = run;
  if (!r || isDone(r.diag)) return;
  r.results = r.results.filter((x) => x.subject !== subjectNow(r));
  go('place');
  advance();
});

/* ---------- placement (place) ---------- */

const ACC: Record<string, string> = { rough: 'Rough', good: 'Good', high: 'High' };

defineScreen('place', () => {
  const r = run;
  if (!r) return `<section ${wrap}><h2>Let’s start from the beginning</h2><button class="btn lg" data-go="onb">Back</button></section>`;
  const subject = subjectNow(r);
  const n = asked(r.diag), many = r.queue.length > 1;
  const acc = accuracy(r.diag);
  const shown = Math.min(MAX_Q, r.pick !== null ? n : n + 1);
  const meter = `<div class="pb" role="img" aria-label="Placement accuracy: ${ACC[acc]}"><i style="width:${Math.round(confidence(r.diag) * 100)}%"></i></div><div class="row" style="justify-content:space-between"><small>${many ? subject + ' · ' : ''}Question ${shown} of up to ${MAX_Q}</small><small>Accuracy: <b>${ACC[acc]}</b></small></div>`;
  if (r.warn) {
    const lead = acc === 'rough' ? 'KOVA has only a rough idea of where you are.' : 'KOVA has a good idea, but not a sure one yet.';
    return `<section ${wrap}>${meter}<div class="card" role="alertdialog" aria-label="Skip placement?"><h3>Skip the rest?</h3><p class="mut">${lead} If you skip now, your placement will be less accurate, so some lessons may start too easy or too hard. More questions make the plan fit you better.</p><div class="stack" style="gap:8px"><button class="btn lg" data-a="pl-keep">Keep going</button><button class="btn ghost" data-a="pl-skip-anyway">Skip anyway</button></div></div></section>`;
  }
  const q = r.cur;
  if (!q) return `<section ${wrap}>${meter}<p class="mut">Getting your next question…</p></section>`;
  const p = r.pick;
  const hintBox = r.hintLoading ? '<div class="qhb pl-hint-box" role="status">Thinking of a small hint…</div>' : r.hintText ? `<div class="qhb pl-hint-box" role="status"><b>Hint:</b> ${rich(r.hintText)}</div>` : '';
  const opts = (q.options ?? []).map((o, i) => `<button class="opt ${p !== null ? `${o === q.answer ? 'ok ' : ''}${o === p ? 'sel' : ''}${o !== q.answer && o === p ? ' no' : ''}` : ''}" aria-pressed="${p === o}" data-a="pl-pick" data-i="${i}"><span>${rich(o)}</span></button>`).join('');
  const last = p !== null && isDone(r.diag);
  const more = r.idx < r.queue.length - 1;
  const fb = p !== null
    ? `<p class="mut"><b>${p === IDK ? 'No problem, that helps us. ' : p === q.answer ? 'Correct. ' : 'Not quite. '}</b>${p === IDK ? `The answer is ${rich(q.answer)}. ` : ''}${rich(q.why)}<br><small>You can still change your answer before continuing.</small></p>${explainButton()}<div class="row"><button class="btn ghost" data-a="pl-idk" aria-pressed="${p === IDK}">I don’t know yet</button><button class="btn lg" data-a="pl-next">${last ? (more ? 'Continue' : 'See my results') : 'Next'}</button></div>`
    : `<button class="btn ghost" data-a="pl-idk">I don’t know yet</button>`;
  const src = q.source === 'ai' && q.inference ? `<span class="chip">${q.inference === 'on_device' ? I('shield', 'sm') + ' On device' : I('globe', 'sm') + ' Cloud'}</span>` : '';
  const topic = `<div class="row"><span class="chip">${esc(q.topic)}</span>${src}</div>`;
  const skip = canSkip(r.diag)
    ? `<button class="btn ghost" data-a="pl-skip">Skip the rest</button>`
    : `<small class="mut">You can skip after ${MIN_Q} questions. More questions give a more accurate start.</small>`;
  return `<div class="qpage"><section ${wrap}>${meter}${topic}<div class="pl-question-box"><button class="ib micro qhint placement-hint" id="pl-hint" data-a="pl-hint" aria-label="Show a hint" title="Hint" hidden>${I('bulb', 'sm')}</button><h2 data-len="${qLen(q.q)}">${rich(q.q)}</h2></div>${hintBox}<div class="opts">${opts}</div>${fb}${skip}</section>${footer()}</div>`;
});

/* ---------- results (res) ---------- */

const TIERS = ['Foundations', 'Core', 'Intermediate', 'Advanced'];

/** Mastery as it will be after this placement: saved progress plus every result so far. */
const mergedMastery = (r: Run): Record<string, string | undefined> => Object.assign({}, S.mastery, ...r.results.map((x) => x.status));

defineScreen('res', () => {
  const r = run;
  const p = r?.results.find((x) => x.subject === (r ? subjectNow(r) : ''));
  if (!r || !p) return `<section ${wrap}><h2>Let’s start from the beginning</h2><button class="btn lg" data-go="onb">Back</button></section>`;
  const names = (ids: readonly string[]): string => ids.map((id) => esc(concept(id)?.name ?? id)).join(', ');
  const m = mergedMastery(r) as Parameters<typeof buildPlan>[1];
  const plan = buildPlan(p.subject, m);
  const w = planWindow(plan);
  const accNote = p.accuracy === 'high' ? 'Accuracy: high. KOVA is confident about where you are.'
    : p.accuracy === 'good' ? 'Accuracy: good. A few topics are still estimates.'
      : p.skipped ? 'Accuracy: rough, because you skipped early. Your plan may start too easy or too hard.' : 'Accuracy: rough.';
  const roots = p.rootGaps.slice(0, 3).map((id) => {
    const chain = chainFor(id, m);
    const need = chain.map((c) => `${esc(c.name)} ${c.ok ? '✓' : '✗'}`).join(', ');
    return `<li><b>${esc(concept(id)?.name ?? id)}</b>${chain.length ? `<br><small>Builds on: ${need}</small>` : ''}</li>`;
  }).join('');
  const strong = p.strengths.slice(0, 5);
  const days = (id: string): string => daysText(moduleDays(lessonCount(id), S.mins));
  const item = (id: string): string => `${esc(concept(id)?.name ?? id)} <small>(${lessonCount(id)} lessons)</small>`;
  const planHtml = w.now
    ? `<p><b>This week:</b> ${item(w.now.id)}<br><small>${days(w.now.id)} at ${S.mins} min a day${w.now.subject !== p.subject ? ` · ${w.now.subject} first, because ${esc(p.subject)} needs it` : ''}</small></p>${w.next.length ? `<p><b>Next:</b> ${w.next.map((x) => esc(concept(x.id)?.name ?? x.id)).join(', then ')}</p>` : ''}${w.more ? `<p class="mut"><small>${w.more} more module${w.more === 1 ? '' : 's'} after that. KOVA shows them one at a time.</small></p>` : ''}`
    : `<p>You already know everything in this track. Pick another subject, or review any module.</p>`;
  const mins = `<div class="chips" role="group" aria-label="Study minutes per day">${MINUTE_CHOICES.map((x) => `<button class="pick ${S.mins === x ? 'on' : ''}" style="padding:6px 12px;font-size:14px" data-a="set-mins" data-n="${x}">${x} min</button>`).join('')}</div>`;
  const nextSubject = r.queue[r.idx + 1];
  const improve = p.accuracy !== 'high' && !isDone(r.diag) ? `<button class="btn ghost" data-a="pl-more">Answer more questions to improve accuracy</button>` : '';
  const title = r.queue.length > 1 ? `Your starting point · ${p.subject}` : 'Your starting point';
  const trackTitle = TRACKS[p.subject].title;
  return `<section class="stack" style="margin:auto;max-width:560px;gap:16px;text-align:center">${K()}<h2>${title}</h2><div class="card" style="text-align:start"><p><b>${esc(trackTitle)}</b> · Level ${p.level} of 4 (${TIERS[p.level - 1]}) · ${p.asked} question${p.asked === 1 ? '' : 's'}</p><div class="pb" role="img" aria-label="Accuracy ${p.accuracy}"><i style="width:${Math.round(p.confidence * 100)}%"></i></div><p class="mut"><small>${accNote}</small></p><p><b>You know:</b> ${strong.length ? names(strong) : 'We are still discovering this.'}</p>${p.rootGaps.length ? `<p><b>Where it gets hard:</b></p><ul>${roots}</ul>` : '<p><b>Gaps:</b> none found.</p>'}</div><div class="card" style="text-align:start"><h3>Your plan</h3>${planHtml}<p><small>Study time per day:</small></p>${mins}</div>${improve}${nextSubject ? `<button class="btn lg" data-a="res-next">Next: ${nextSubject} placement</button>` : `<button class="btn lg" data-a="enter">Enter KOVA</button>`}</section>`;
});

defineAction('res-next', () => {
  const r = run;
  if (!r || r.idx >= r.queue.length - 1) return;
  r.idx++;
  beginSubject();
});

defineAction('enter', () => {
  const r = run;
  if (!r) return;
  for (const p of r.results) applyPlacement(p);
  const first = r.results.map((p) => p.subject).find((s) => buildPlan(s, S.mastery).length > 0) ?? (r.results[0]?.subject as TrackSubject);
  S.sj = first as Subject;
  const now = buildPlan(first, S.mastery)[0];
  S.cm = now?.id ?? '';
  S.li = now ? nextLesson(now.id) : 1;
  S.aw.placed = 1;
  checkAwards(2300);
  S.ob = 0;
  run = null;
  go('menu');
});

startFooter();

/** The logo on onboarding, placement and results: home, with a warning if answers would be lost. */
defineAction('brand', () => {
  const home = (): void => { run = null; S.ob = 0; go(homeRoute(isReturning(S))); };
  const midway = (S.r === 'place' && run !== null && asked(run.diag) > 0) || (S.r === 'res' && run !== null);
  if (midway) confirmLeave(PLACEMENT_LEAVE, home); else home();
});

// Keep keyboard focus useful after each question: Next if shown, otherwise the first answer.
onRender(() => {
  if (S.r !== 'place') return;
  const el = document.querySelector<HTMLElement>('#app .btn.lg') ?? document.querySelector<HTMLElement>('#app .opt');
  el?.focus({ preventScroll: true });
});

// Dev-only hook for the Playwright test (stripped from production builds): the current answer and topic.
if (import.meta.env.DEV) (window as unknown as { __kova?: unknown }).__kova = { cur: () => (run?.cur ? { answer: run.cur.answer, concept: run.cur.concept } : null) };
