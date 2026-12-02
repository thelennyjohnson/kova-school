import { hint as aiHint } from '../ai/hybrid';
import { checkAwards } from '../core/awards';
import { $, $$, I, K, esc, toast } from '../core/dom';
import { rich, qLen } from '../core/math';
import { confirmLeave, homeRoute, isReturning, QUIZ_LEAVE } from '../core/leave';
import { defineAction, go } from '../core/router';
import { S } from '../core/state';
import { normalizeLocale } from '../core/languages';
import { playSfx } from '../core/sfx';
import { formatQuizSpeech, isVoiceOn, registerVoiceQuiz, speakText } from '../core/voice';
import { concept } from '../data/concepts';
import { explainButton, setExplain } from './explain';
import { footer } from './footer';
import type { Question } from '../data/types';
import { localizeQuestion } from '../i18n/questions';
import { t } from '../i18n/text';

/**
 * Quiz overlay (`#qz` in index.html). One generic runner used by practice, review and module checks:
 * the caller supplies the questions, the pass mark and what happens at the end.
 */
export interface QuizSpec {
  title: string;
  /** Fresh questions (called again for a retry). */
  make: () => Question[];
  pass: number;
  /** Called once at the end with the result; return the text for the result card. */
  onFinish: (r: { score: number; total: number; pass: boolean }) => { note: string; xp?: number; retryLabel?: string };
  /** Called when the learner taps Continue after passing. */
  onContinue: () => void;
  /** Optional: what the button after a fail does instead of re-running the quiz (e.g. back to the lesson text). */
  onRetry?: () => void;
  /** Play the supplied module pass/fail sound at the result screen. */
  resultSound?: 'module';
}

interface Quiz { spec: QuizSpec; qs: Question[]; qi: number; sc: number; sel: number; touched: boolean; done: boolean; hinted: boolean }
let Qz: Quiz | null = null;
const qhintButton = $<HTMLButtonElement>('#qhint');
if (qhintButton) qhintButton.innerHTML = I('bulb', 'sm');
/** The last question missed in the current quiz (handed to KOVA AI). */
export let lastMiss: { q: string; a: string; w: string; p: string } | null = null;

const HINT_WAIT_MS = 60_000;
const HINT_SHOW_MS = 5_000;
let hintTimer: number | null = null;

function stopHintTimer(): void {
  if (hintTimer !== null) { clearTimeout(hintTimer); hintTimer = null; }
  const b = $<HTMLButtonElement>('#qhint');
  if (b) { b.hidden = true; b.classList.remove('wiggle'); }
}

function scheduleHint(): void {
  stopHintTimer();
  const z = Qz;
  if (!z || z.done || z.hinted) return;
  hintTimer = window.setTimeout(() => {
    const cur = Qz, b = $<HTMLButtonElement>('#qhint'), c = $<HTMLButtonElement>('#qc');
    if (!cur || cur !== z || cur.done || cur.hinted || c?.dataset.n || !b) return;
    b.hidden = false;
    b.classList.add('wiggle');
    hintTimer = window.setTimeout(() => {
      if (Qz !== z || z.done || z.hinted || $<HTMLButtonElement>('#qc')?.dataset.n) return;
      scheduleHint();
    }, HINT_SHOW_MS);
  }, HINT_WAIT_MS);
}

async function openHint(): Promise<void> {
  const z = Qz, b = $<HTMLButtonElement>('#qhint'), c = $<HTMLButtonElement>('#qc');
  if (!z || z.done || z.hinted || c?.dataset.n || !b || b.hidden || !b.classList.contains('wiggle')) return;
  const q = z.qs[z.qi];
  if (!q) return;
  z.hinted = true;
  stopHintTimer();
  const qb = $('#qb');
  if (!qb) return;
  let box = $('#qhb');
  if (!box) { box = document.createElement('div'); box.id = 'qhb'; box.className = 'qhb'; qb.appendChild(box); }
  box.innerHTML = `<small class="mut">Thinking of a hint…</small>`;
  const r = await aiHint(q);
  if (Qz !== z || z.done || $<HTMLButtonElement>('#qc')?.dataset.n) return;
  const fallback = (q.concept ? concept(q.concept)?.idea : '') || `Look closely at the key idea in ${q.topic}.`;
  const text = r.text?.trim() || fallback;
  const chip = r.source ? `<span class="chip">${r.source === 'on_device' ? I('shield', 'sm') + ' On device' : I('globe', 'sm') + ' Cloud'}</span>` : '<span class="chip">Offline</span>';
  box.innerHTML = `<span style="flex:1;min-width:180px"><b>Hint:</b> ${rich(text)}</span>${chip}`;
  if (isVoiceOn()) void speakText(text);
}

const norm = (x: string): string => x.toLowerCase().replace(/[\s,]/g, '');

function conf(n: number): void {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const C = ['#178a43', '#f5a524', '#f2701a', '#3b9eff', '#e0527a'];
  for (let i = 0; i < n; i++) {
    const d = document.createElement('i');
    d.className = 'conf';
    d.style.left = Math.random() * 100 + 'vw';
    d.style.background = C[i % 5] as string;
    document.body.appendChild(d);
    d.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: `translate(${Math.random() * 120 - 60}px,${innerHeight + 40}px) rotate(${Math.random() * 720}deg)` }],
      { duration: 1400 + Math.random() * 1200, easing: 'cubic-bezier(.2,.6,.3,1)' }).onfinish = () => d.remove();
  }
}

export function openQuiz(spec: QuizSpec): void {
  const qs = spec.make().map((q) => localizeQuestion(q, normalizeLocale(S.lang || 'en')));
  if (!qs.length) { toast('Questions for this lesson are on their way'); return; }
  Qz = { spec, qs, qi: 0, sc: 0, sel: -1, touched: false, done: false, hinted: false };
  lastMiss = null;
  $('#qz')?.classList.add('open');
  const ft = $('#qft'); if (ft) ft.innerHTML = footer();
  ques();
}

function closeQuiz(): void { stopHintTimer(); $('#qz')?.classList.remove('open'); Qz = null; }

/** Leave the quiz for another screen (asks first if answers would be lost), then run `then`. */
export function leaveQuizThen(then: () => void): void {
  const run = (): void => { closeQuiz(); then(); };
  if (Qz && Qz.touched && !Qz.done) confirmLeave(QUIZ_LEAVE, run);
  else run();
}
export const quizOpen = (): boolean => Qz !== null;

/** Leave the quiz (X, Escape or the logo). Warn first only if answers would be thrown away. */
function leaveQuiz(home: boolean): void {
  const go_ = (): void => { closeQuiz(); if (home) go(homeRoute(isReturning(S))); };
  if (Qz && Qz.touched && !Qz.done) confirmLeave(QUIZ_LEAVE, go_);
  else go_();
}

function ques(): void {
  const z = Qz as Quiz;
  const q = z.qs[z.qi] as Question;
  const f = $('#qf'), c = $<HTMLButtonElement>('#qc'), n = z.qs.length;
  if (!f || !c) return;
  z.sel = -1;
  z.hinted = false;
  f.className = 'foot';
  const qm = $('#qm'); if (qm) qm.innerHTML = '';
  c.textContent = t('check');
  c.style.display = '';
  c.disabled = true;
  delete c.dataset.n;
  const qp = $('#qp'); if (qp) qp.style.width = z.qi / n * 100 + '%';
  const body = q.options?.length
    ? `<div class="opts">${q.options.map((o, i) => `<button class="opt" data-a="qopt" data-i="${i}"><span>${rich(o)}</span></button>`).join('')}</div>`
    : `<div class="form"><input type="text" id="ans" placeholder="Final answer" aria-label="Final answer"></div>`;
  const qb = $('#qb');
  if (qb) {
    qb.innerHTML = `<div class="q-head"><small>${esc(z.spec.title)} · question ${z.qi + 1} of ${n}${q.work ? ' · work it out first' : ''}</small><div class="q" data-len="${qLen(q.q)}">${rich(q.q)}</div></div>${body}`;
    const head = $('.q-head', qb);
    if (head && qhintButton) head.append(qhintButton);
  }
  const ans = $<HTMLInputElement>('#ans');
  if (ans) ans.oninput = () => { c.disabled = !ans.value.trim(); };
  (ans ?? $('.opt'))?.focus({ preventScroll: true });
  const ov = $('#qz'); if (ov) ov.scrollTop = 0;
  scheduleHint();
  if (isVoiceOn()) void speakText(formatQuizSpeech(q));
}

function check(): void {
  const z = Qz;
  const c = $<HTMLButtonElement>('#qc'), f = $('#qf');
  if (!z || !c || !f) return;
  if (c.dataset.n) { z.qi++; if (z.qi < z.qs.length) ques(); else fin(); return; }
  stopHintTimer();
  z.touched = true;
  const q = z.qs[z.qi] as Question;
  const picked = q.options?.length ? (q.options[z.sel] ?? '') : ($<HTMLInputElement>('#ans')?.value ?? '');
  const ok = q.options?.length ? picked === q.answer : norm(picked) === norm(q.answer);
  setExplain({ title: q.topic, conceptId: q.concept, q, picked, ok });
  playSfx(ok ? 'answer-correct' : 'answer-wrong');
  if (ok) z.sc++; else lastMiss = { q: q.q, a: q.answer, w: q.why, p: picked };
  if (q.options?.length) {
    $$('.opt').forEach((b, i) => {
      (b as HTMLButtonElement).disabled = true;
      b.classList.remove('sel');
      if (q.options?.[i] === q.answer) b.classList.add('ok');
      else if (i === z.sel) b.classList.add('no');
    });
  }
  f.className = 'foot ' + (ok ? 'ok' : 'no');
  const qm = $('#qm');
  if (qm) qm.innerHTML = `<b>${ok ? 'Nice work!' : 'Not quite'}</b><br><small>${rich(q.why)}</small>${ok ? '' : `<br><small>Answer: <b>${rich(q.answer)}</b></small>`}<br>${explainButton()}`;
  const qb = $('#qb');
  if (!ok && qb) { qb.classList.add('shake'); window.setTimeout(() => qb.classList.remove('shake'), 400); } else conf(14);
  c.textContent = z.qi < z.qs.length - 1 ? t('continue') : t('finish');
  c.dataset.n = '1';
  c.focus({ preventScroll: true });
  f.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  if (isVoiceOn()) void speakText(ok ? `Nice work. ${q.why}` : `Not quite. The answer is ${q.answer}. ${q.why}`);
}

function fin(): void {
  const z = Qz as Quiz;
  stopHintTimer();
  z.done = true;
  const total = z.qs.length, pass = z.sc >= Math.min(z.spec.pass, total);
  if (z.spec.resultSound === 'module') playSfx(pass ? 'module-passed' : 'module-failed');
  if (z.sc === total) S.aw.perfect++;
  const res = z.spec.onFinish({ score: z.sc, total, pass });
  checkAwards(0);
  const qp = $('#qp'); if (qp) qp.style.width = '100%';
  const f = $('#qf'); if (f) f.className = 'foot';
  const qm = $('#qm'); if (qm) qm.innerHTML = '';
  const c = $('#qc'); if (c) c.style.display = 'none';
  setExplain(null);
  const qb = $('#qb');
  const xp = res.xp ?? 0;
  if (qb) qb.innerHTML = `<div class="stack" style="margin:auto;text-align:center;justify-items:center">${K()}<h2>${pass ? 'Well done' : 'Almost there'}</h2><div class="big">${z.sc}/${total}</div><p class="mut">${esc(res.note)}</p>${xp ? `<span class="chip g">${I('bolt', 'sm fill')} +<span id="gn">0</span> XP</span>` : ''}<button class="btn lg" id="en">${pass ? 'Continue' : esc(res.retryLabel ?? 'Try again')}</button></div>`;
  if (pass) {
    conf(xp ? 60 : 24);
    const gn = $('#gn');
    if (gn) { const t0 = performance.now(); const step = (t: number): void => { const k = Math.min(1, (t - t0) / 900); gn.textContent = String(Math.round(xp * k)); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
  }
  const en = $('#en');
  if (en) en.onclick = () => {
    const spec = z.spec;
    closeQuiz();
    if (pass) spec.onContinue(); else if (spec.onRetry) spec.onRetry(); else openQuiz(spec);
  };
}

registerVoiceQuiz(() => (Qz ? Qz.qs[Qz.qi] ?? null : null), leaveQuizThen);
defineAction('closeQ', () => leaveQuiz(false));
defineAction('qhome', () => leaveQuiz(true));
defineAction('qhint', () => { void openHint(); });
defineAction('qopt', (el) => {
  const z = Qz, c = $<HTMLButtonElement>('#qc');
  if (!z || !c || c.dataset.n) return;
  z.sel = Number(el.dataset.i);
  $$('.opt').forEach((x) => x.classList.toggle('sel', x === el));
  c.disabled = false;
});
$('#qc')?.addEventListener('click', check);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && Qz) leaveQuiz(false); });
