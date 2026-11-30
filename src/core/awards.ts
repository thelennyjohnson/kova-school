import { concept, TRACK_IDS } from '../data/concepts';
import { today, toast } from './dom';
import { trackDone } from './progress';
import { S, save } from './state';

export interface Award { id: string; ic: string; n: string; d: string; t: number[]; v: () => number }

export const AW: Award[] = [
  { id: 'first', ic: 'medal', n: 'First module mastered', d: 'Pass your first module check', t: [1], v: () => S.aw.passed.length },
  { id: 'lessons', ic: 'book', n: 'Modules mastered', d: 'Pass module checks', t: [2, 4, 6], v: () => S.aw.passed.length },
  { id: 'planting', ic: 'tree', n: 'Longest planting streak', d: 'Grow trees on consecutive days', t: [3, 7, 30], v: () => S.aw.best },
  { id: 'perfect', ic: 'star', n: 'Perfect score', d: 'Score 5 out of 5 on a quiz', t: [1], v: () => S.aw.perfect },
  { id: 'comeback', ic: 'refresh', n: 'Comeback', d: 'Pass a module after an earlier miss', t: [1], v: () => S.aw.comeback },
  { id: 'curious', ic: 'bulb', n: 'Curious mind', d: 'Use Kova Explain 5 times', t: [5], v: () => S.aw.explain },
  { id: 'placed', ic: 'target', n: 'Placement complete', d: 'Finish the placement check', t: [1], v: () => S.aw.placed },
  { id: 'track', ic: 'flag', n: 'Track finished', d: 'Master every module in a track', t: [1], v: () => (TRACK_IDS.some((s) => trackDone(s) && S.aw.passed.some((id) => concept(String(id))?.subject === s)) ? 1 : 0) },
];

/** Records newly earned award levels (date + `fresh`) and returns the keys earned just now. */
export function evaluateAwards(): string[] {
  const t = today();
  const got: string[] = [];
  for (const a of AW) {
    a.t.forEach((x, i) => {
      const k = `${a.id}:${x}`;
      if (a.v() >= x && !S.aw.dates[k]) {
        S.aw.dates[k] = t;
        S.aw.fresh.push(k);
        S.aw.latest = { n: a.n + (a.t.length > 1 ? ' · level ' + (i + 1) : ''), ic: a.ic };
        got.push(k);
      }
    });
  }
  return got;
}

export function checkAwards(delay = 0): void {
  if (!evaluateAwards().length) return;
  save();
  const n = S.aw.latest?.n ?? '';
  window.setTimeout(() => toast('Award unlocked: ' + n), delay);
}
