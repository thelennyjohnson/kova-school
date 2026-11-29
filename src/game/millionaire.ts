import type { Question } from '../data/types';

/**
 * "Who Wants to Be a Millionaire"-style game, pure rules (no DOM, no AI). Correctness is decided here.
 * 15 questions, levels rising 1-5 (3 per level), a prize ladder in points, safe havens after Q5 and Q10.
 */
export const LADDER: readonly number[] = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000];
/** Number of questions answered at which a prize becomes safe (the prize of question 5 and 10). */
export const SAFE: readonly number[] = [5, 10];
export const TOTAL = LADDER.length;
export const levelOf = (qi: number): 1 | 2 | 3 | 4 | 5 => (Math.floor(qi / 3) + 1) as 1 | 2 | 3 | 4 | 5;

export type Lifeline = 'fifty' | 'ask' | 'skip';
export type Phase = 'play' | 'locked' | 'over';

export interface Game {
  subject: string;
  qs: Question[];
  /** One spare question per level, used by the Skip lifeline. */
  spare: Question[];
  qi: number;
  used: Record<Lifeline, boolean>;
  /** Option indexes removed by 50:50 for the current question. */
  hidden: number[];
  phase: Phase;
  /** Index the player picked for the current question (-1 = none). */
  pick: number;
  /** Set when the game ends: points banked. */
  points: number;
  result: '' | 'won' | 'wrong' | 'walked';
}

export const prizeAfter = (answered: number): number => (answered <= 0 ? 0 : (LADDER[Math.min(answered, TOTAL) - 1] as number));
/** What the player keeps if they get a question wrong after `answered` correct answers. */
export const safePrize = (answered: number): number => {
  const s = [...SAFE].filter((n) => n <= answered).pop();
  return s ? prizeAfter(s) : 0;
};

/**
 * Build a game from candidate questions per level (index 0 = level 1). Needs 3 per level; a 4th is the spare.
 * Returns null when a level has fewer than 3 usable questions (caller then falls back to the bank).
 */
export function newGame(subject: string, byLevel: ReadonlyArray<readonly Question[]>): Game | null {
  const qs: Question[] = [], spare: Question[] = [], seen = new Set<string>();
  for (let l = 0; l < 5; l++) {
    const pool = (byLevel[l] ?? []).filter((q) => q.options?.length === 4 && q.options.includes(q.answer) && !seen.has(q.id));
    if (pool.length < 3) return null;
    pool.slice(0, 4).forEach((q) => seen.add(q.id));
    qs.push(...pool.slice(0, 3));
    if (pool[3]) spare.push(pool[3]);
  }
  return { subject, qs, spare, qi: 0, used: { fifty: false, ask: false, skip: false }, hidden: [], phase: 'play', pick: -1, points: 0, result: '' };
}

export const current = (g: Game): Question => g.qs[g.qi] as Question;

/** Lock in the chosen option. Returns whether it was right and ends the game on a wrong answer or a win. */
export function lockIn(g: Game, i: number): boolean {
  if (g.phase !== 'play') return false;
  const q = current(g);
  if (g.hidden.includes(i) || !q.options?.[i]) return false;
  g.pick = i;
  const ok = q.options[i] === q.answer;
  g.phase = 'locked';
  if (!ok) { g.phase = 'over'; g.result = 'wrong'; g.points = safePrize(g.qi); }
  else if (g.qi === TOTAL - 1) { g.phase = 'over'; g.result = 'won'; g.points = prizeAfter(TOTAL); }
  return ok;
}

/** After a right answer is shown: next question. */
export function advance(g: Game): void {
  if (g.phase !== 'locked') return;
  g.qi++; g.pick = -1; g.hidden = []; g.phase = 'play';
}

/** Take the points won so far and stop. Allowed only while a question is open. */
export function walkAway(g: Game): void {
  if (g.phase !== 'play') return;
  g.phase = 'over'; g.result = 'walked'; g.points = prizeAfter(g.qi);
}

export const canUse = (g: Game, l: Lifeline): boolean => g.phase === 'play' && !g.used[l] && (l !== 'skip' || Boolean(g.spare[levelOf(g.qi) - 1])) && (l !== 'fifty' || g.hidden.length === 0);

/** 50:50: hide two wrong options. `rng` is injectable for tests. */
export function fifty(g: Game, rng: () => number = Math.random): boolean {
  if (!canUse(g, 'fifty')) return false;
  const q = current(g);
  const wrong = (q.options ?? []).map((o, i) => (o === q.answer ? -1 : i)).filter((i) => i >= 0);
  g.hidden = wrong.map((i) => ({ i, k: rng() })).sort((a, b) => a.k - b.k).slice(0, 2).map((x) => x.i);
  g.used.fifty = true;
  return true;
}

/** Skip: swap in this level's spare question. */
export function skip(g: Game): boolean {
  if (!canUse(g, 'skip')) return false;
  const s = g.spare[levelOf(g.qi) - 1] as Question;
  g.qs[g.qi] = s;
  g.used.skip = true; g.hidden = [];
  return true;
}

/** Mark the AI lifeline used (the caller only does this after a real answer arrived). */
export function markAsk(g: Game): void { g.used.ask = true; }

/** Small XP for game points: 1 XP per 100 points, at most `cap` XP per day. Returns the XP to add. */
export function xpFor(points: number, alreadyToday: number, cap = 20): number {
  return Math.max(0, Math.min(Math.floor(points / 100), cap - alreadyToday));
}
