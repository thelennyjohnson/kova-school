import { askAudience, aiEnabled, type Source } from '../ai/hybrid';
import { getQuestions, pickFromBank } from '../ai/questions';
import { $, I, K, esc, toast, today } from '../core/dom';
import { qLen, rich } from '../core/math';
import { defineAction, defineScreen, render } from '../core/router';
import { S } from '../core/state';
import { normalizeLocale } from '../core/languages';
import { failMessage } from '../core/tutorLogic';
import type { Level, Question, Subject } from '../data/types';
import { localizeQuestion } from '../i18n/questions';
import { advance, canUse, current, fifty, LADDER, levelOf, lockIn, markAsk, newGame, prizeAfter, safePrize, SAFE, skip, TOTAL, walkAway, xpFor, type Game } from '../game/millionaire';

/** Millionaire minigame screen. Questions: AI first (validated, cached) then the offline bank. */
const SUBJECTS: Array<[Subject, string]> = [['Mathematics', 'target'], ['Physics', 'bolt'], ['English', 'book'], ['General Knowledge', 'globe']];
const WAIT_MS = 6000;

let G: Game | null = null;
let loading = false;
let sel = -1;
let asking = false;
let note: { text: string; src: Source | null } | null = null;
let banked = false;
let gained = 0;

const fmt = (n: number): string => n.toLocaleString('en-US');

async function levelQs(subject: Subject, level: Level): Promise<Question[]> {
  const fallback = pickFromBank({ subject, level, n: 4, pool: 'game' });
  const timeout = new Promise<Question[]>((r) => window.setTimeout(() => r(fallback), WAIT_MS));
  const got = await Promise.race([getQuestions({ subject, level, n: 4, pool: 'game' }).catch(() => fallback), timeout]);
  return (got.length >= 3 ? got : fallback).map((q) => localizeQuestion(q, normalizeLocale(S.lang || 'en')));
}

async function start(subject: Subject): Promise<void> {
  loading = true; G = null; sel = -1; note = null; banked = false; gained = 0;
  render();
  const lv: Level[] = [1, 2, 3, 4, 5];
  const by = await Promise.all(lv.map((l) => levelQs(subject, l)));
  G = newGame(subject, by) ?? newGame(subject, lv.map((l) => pickFromBank({ subject, level: l, n: 4, pool: 'game' }).map((q) => localizeQuestion(q, normalizeLocale(S.lang || 'en')))));
  loading = false;
  if (!G) toast('Could not start the game');
  render();
}

/** Bank the points once the game is over: game points, plus a little XP (capped per day). */
function bank(g: Game): void {
  if (banked || g.phase !== 'over') return;
  banked = true;
  S.gp += g.points;
  const done = S.gxp.d === today() ? S.gxp.n : 0;
  gained = xpFor(g.points, done);
  S.gxp = { d: today(), n: done + gained };
  S.xp += gained;
}

const rung = (i: number, g: Game): string => {
  const safe = SAFE.includes(i + 1);
  const cls = i === g.qi && g.phase !== 'over' ? 'on' : '';
  const done = i < g.qi || (i === g.qi && g.phase === 'locked');
  return `<div class="li ${cls}" ${cls ? 'aria-current="step"' : ''} style="${cls ? 'background:var(--gl);border-radius:var(--r1);font-weight:800' : ''}"><small style="width:24px">${i + 1}</small><span style="flex:1">${fmt(LADDER[i] as number)}</span>${safe ? I('shield', 'sm') : done ? I('check', 'sm') : ''}</div>`;
};

function picker(): string {
  return `<div class="crumb"><button data-go="menu">Menu</button> / Millionaire</div><div class="two"><div class="mcol"><div class="row" style="flex-wrap:nowrap;gap:12px">${K('masc" style="width:64px;height:64px;animation:none')}<div><h1 style="font-size:32px">Millionaire</h1><p class="mut">Answer 15 questions to win up to ${fmt(LADDER[TOTAL - 1] as number)} points. Pick a subject.</p></div></div>
<div class="opts">${SUBJECTS.map(([s, ic]) => `<button class="pick" data-a="g-start" data-s="${s}"><span class="tico">${I(ic)}</span><b>${s}</b></button>`).join('')}</div></div>
<div class="card"><h3>How it works</h3><div class="li">${I('check')}Questions get harder every three steps</div><div class="li">${I('shield')}Points are safe after question 5 and 10</div><div class="li">${I('check')}Lifelines: 50:50, Ask KOVA AI and Skip, once each</div><div class="li">${I('check')}Answers are checked by fixed rules, never by AI</div><div class="li">${I('bolt')}Points earn a little XP, up to 20 a day</div><p class="mut"><small>Game points saved: ${fmt(S.gp)}</small></p></div></div>`;
}

function play(g: Game): string {
  const q = current(g), over = g.phase === 'over', locked = g.phase !== 'play';
  const opts = (q.options ?? []).map((o, i) => {
    const hidden = g.hidden.includes(i);
    let cls = i === sel && !locked ? ' sel' : '';
    if (locked) { if (o === q.answer) cls = ' ok'; else if (i === g.pick) cls = ' no'; }
    return `<button class="opt${cls}" data-a="g-opt" data-i="${i}" ${locked || hidden ? 'disabled' : ''} ${hidden ? 'style="visibility:hidden"' : ''}><span>${rich(o)}</span></button>`;
  }).join('');
  const ll = (k: 'fifty' | 'ask' | 'skip', label: string, ic: string): string => `<button class="btn ghost sm" data-a="g-${k}" ${canUse(g, k) && !asking ? '' : 'disabled'}>${I(ic, 'sm')} ${label}</button>`;
  const chip = note?.src ? `<br><span class="chip">${note.src === 'on_device' ? I('shield', 'sm') + ' On device' : I('globe', 'sm') + ' Cloud'}</span>` : '';
  const hint = asking ? `<div class="bub msg ai"><small class="mut">KOVA AI is thinking…</small></div>` : note ? `<div class="bub msg ai">${rich(note.text)}${chip}<br><small class="mut">KOVA AI can be wrong. You decide.</small></div>` : '';
  const aiChip = q.source === 'ai' && q.inference ? `<span class="chip">${q.inference === 'on_device' ? I('shield', 'sm') + ' On device' : I('globe', 'sm') + ' Cloud'}</span>` : '';
  let foot = '';
  if (g.phase === 'play') foot = `<div class="row"><button class="btn" data-a="g-lock" ${sel < 0 ? 'disabled' : ''}>Final answer</button><button class="btn ghost" data-a="g-walk">Take ${fmt(prizeAfter(g.qi))} points and stop</button></div>`;
  else if (g.phase === 'locked') foot = `<div class="warn" role="status">${I('check', 'sm')}<span><b>Correct!</b> ${rich(q.why)}</span></div><button class="btn" data-a="g-next">Next question ${I('arrow', 'sm')}</button>`;
  else {
    const t = g.result === 'won' ? 'You won the top prize!' : g.result === 'wrong' ? 'Not quite' : 'You stopped with your points';
    const why = g.result === 'wrong' ? `<p>The answer is <b>${rich(q.answer)}</b>. ${rich(q.why)}</p>` : '';
    foot = `<div class="card" role="status"><h2>${t}</h2>${why}<div class="big">${fmt(g.points)}</div><small>game points${g.result === 'wrong' && g.points === 0 ? ' (nothing was safe yet; reach question 5 to lock in points)' : ''}</small><div class="row">${gained ? `<span class="chip g">${I('bolt', 'sm')}+${gained} XP</span>` : ''}<span class="chip">${I('trophy', 'sm')}${fmt(S.gp)} total points</span></div><div class="row"><button class="btn" data-a="g-again">Play again</button><button class="btn ghost" data-go="menu">Back to menu</button></div></div>`;
  }
  const safeNow = safePrize(g.qi);
  return `<div class="crumb"><button data-go="menu">Menu</button> / Millionaire · ${esc(g.subject)}</div><div class="two"><div class="mcol"><small>Question ${g.qi + 1} of ${TOTAL} · level ${levelOf(g.qi)} · for ${fmt(LADDER[g.qi] as number)} points</small>${aiChip ? `<div>${aiChip}</div>` : ''}<div class="q" data-len="${qLen(q.q)}" style="font-weight:900">${rich(q.q)}</div><div class="opts">${opts}</div>${hint}${foot}${over ? '' : `<small class="mut">Safe prize now: ${fmt(safeNow)} points</small>`}</div>
<div class="mcol"><div class="card"><h3>Lifelines</h3><div class="chips">${ll('fifty', '50:50', 'shuffle')}${ll('ask', 'Ask KOVA AI', 'bot')}${ll('skip', 'Skip', 'arrow')}</div></div><div class="card"><h3>Prize ladder</h3>${[...Array(TOTAL).keys()].reverse().map((i) => rung(i, g)).join('')}</div></div></div>`;
}

defineScreen('game', () => {
  if (loading) return `<section class="stack" style="margin:auto;max-width:560px;gap:16px;text-align:center;justify-items:center">${K()}<h2>Getting your questions…</h2><p class="mut">Questions come from KOVA AI when it is available, and from the offline bank otherwise.</p></section>`;
  if (!G) return picker();
  if (G.phase === 'over') bank(G);
  return play(G);
});

defineAction('g-start', (el) => { void start(el.dataset.s as Subject); });
defineAction('g-again', () => { const s = (G?.subject ?? 'Mathematics') as Subject; G = null; void start(s); });
defineAction('g-opt', (el) => { if (G?.phase === 'play') { sel = Number(el.dataset.i); render(); $<HTMLButtonElement>('[data-a="g-lock"]')?.focus({ preventScroll: true }); } });
defineAction('g-lock', () => { if (G && sel >= 0) { lockIn(G, sel); render(); } });
defineAction('g-next', () => { if (G) { advance(G); sel = -1; note = null; render(); } });
defineAction('g-walk', () => { if (G) { walkAway(G); render(); } });
defineAction('g-fifty', () => { if (G && fifty(G)) { if (G.hidden.includes(sel)) sel = -1; render(); } });
defineAction('g-skip', () => { if (G && skip(G)) { sel = -1; note = null; render(); } });
defineAction('g-ask', () => {
  const g = G;
  if (!g || !canUse(g, 'ask')) return;
  if (!aiEnabled()) { toast('KOVA AI is not available here. Try 50:50 or Skip.'); return; }
  const q = current(g);
  asking = true; note = null; render();
  void askAudience(q, (q.options ?? []).filter((_, i) => !g.hidden.includes(i))).then((r) => {
    asking = false;
    if (G !== g || g.qs[g.qi] !== q) return;
    if (r.text) { note = { text: r.text.trim(), src: r.source }; markAsk(g); }
    else toast(failMessage(r.error) + ' Your lifeline was not used.');
    render();
  });
});

export const resetGame = (): void => { G = null; loading = false; sel = -1; note = null; };
export const gameStarted = (): boolean => G !== null;
