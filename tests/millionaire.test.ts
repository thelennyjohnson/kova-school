import { describe, expect, it } from 'vitest';
import { advance, fifty, LADDER, levelOf, lockIn, newGame, prizeAfter, safePrize, skip, walkAway, xpFor, canUse, markAsk, current } from '../src/game/millionaire';
import { pool } from '../src/data/bank';
import type { Question, Subject } from '../src/data/types';

const SUBJ: Subject[] = ['Mathematics', 'Physics', 'English', 'General Knowledge'];
const byLevel = (s: Subject): Question[][] => [1, 2, 3, 4, 5].map((l) => pool(s, 'game', l as 1));
const game = () => newGame('Mathematics', byLevel('Mathematics')) as NonNullable<ReturnType<typeof newGame>>;
const rightIdx = (q: Question) => (q.options as string[]).indexOf(q.answer);

describe('millionaire engine', () => {
  it('the bank can build a game for every subject (3 per level + spare)', () => {
    for (const s of SUBJ) {
      const g = newGame(s, byLevel(s));
      expect(g, s).not.toBeNull();
      expect(g?.qs).toHaveLength(15);
      expect(new Set(g?.qs.map((q) => q.id)).size).toBe(15);
      expect(g?.spare).toHaveLength(5);
      g?.qs.forEach((q, i) => expect(q.level).toBe(levelOf(i)));
    }
  });
  it('ladder rises and safe havens are Q5 and Q10', () => {
    expect(LADDER).toHaveLength(15);
    expect([...LADDER].sort((a, b) => a - b)).toEqual([...LADDER]);
    expect(safePrize(4)).toBe(0);
    expect(safePrize(5)).toBe(prizeAfter(5));
    expect(safePrize(9)).toBe(prizeAfter(5));
    expect(safePrize(12)).toBe(prizeAfter(10));
  });
  it('a perfect run wins the top prize', () => {
    const g = game();
    for (let i = 0; i < 15; i++) { expect(lockIn(g, rightIdx(current(g)))).toBe(true); if (g.phase === 'locked') advance(g); }
    expect(g.result).toBe('won');
    expect(g.points).toBe(1_000_000);
  });
  it('a wrong answer pays the safe haven only', () => {
    const g = game();
    for (let i = 0; i < 7; i++) { lockIn(g, rightIdx(current(g))); advance(g); }
    const q = current(g);
    expect(lockIn(g, (rightIdx(q) + 1) % 4)).toBe(false);
    expect(g.result).toBe('wrong');
    expect(g.points).toBe(prizeAfter(5));
  });
  it('walking away keeps the current prize', () => {
    const g = game();
    for (let i = 0; i < 3; i++) { lockIn(g, rightIdx(current(g))); advance(g); }
    walkAway(g);
    expect(g.result).toBe('walked');
    expect(g.points).toBe(prizeAfter(3));
  });
  it('50:50 hides two wrong options, never the answer, once', () => {
    const g = game();
    expect(fifty(g)).toBe(true);
    const q = current(g);
    expect(g.hidden).toHaveLength(2);
    expect(g.hidden).not.toContain(rightIdx(q));
    expect(fifty(g)).toBe(false);
    expect(lockIn(g, g.hidden[0] as number)).toBe(false);
    expect(g.phase).toBe('play');
  });
  it('skip swaps in the same-level spare, once', () => {
    const g = game();
    const before = current(g);
    expect(skip(g)).toBe(true);
    expect(current(g).id).not.toBe(before.id);
    expect(current(g).level).toBe(before.level);
    expect(canUse(g, 'skip')).toBe(false);
  });
  it('ask lifeline is only spent when the caller marks it', () => {
    const g = game();
    expect(canUse(g, 'ask')).toBe(true);
    markAsk(g);
    expect(canUse(g, 'ask')).toBe(false);
  });
  it('rejects a game when a level has too few questions', () => {
    expect(newGame('x', [[], [], [], [], []])).toBeNull();
  });
  it('XP is 1 per 100 points with a daily cap', () => {
    expect(xpFor(350, 0)).toBe(3);
    expect(xpFor(1_000_000, 0)).toBe(20);
    expect(xpFor(5000, 18)).toBe(2);
    expect(xpFor(500, 20)).toBe(0);
  });
});
