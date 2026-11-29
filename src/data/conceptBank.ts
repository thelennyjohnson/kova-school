import { hash } from '../ai/schemas';
import { concept } from './concepts';
import { GENERATORS, mulberry32, realise, type Diff, type Rng } from './generators';
import { STATIC } from './staticQs';
import type { Question } from './types';

/** Every question here is tagged with a concept; `level` holds the difficulty 1-3. */
const STATIC_QS: Question[] = STATIC.map(([c, diff, q, a, w, why], i) => {
  const k = concept(c);
  const options = [a, ...w];
  return { id: `s-${c}-${i}`, subject: k?.subject ?? 'Mathematics', topic: k?.name ?? c, concept: c, level: diff, q, options, answer: a, why, source: 'bank' as const, ...(k && k.subject !== 'English' ? { work: /\d/.test(q) } : {}) };
});

export const staticFor = (conceptId: string): Question[] => STATIC_QS.filter((q) => q.concept === conceptId);

const dedupe = (qs: Question[]): Question[] => [...new Map(qs.map((q) => [q.id, q])).values()];
export const allStatic = (): readonly Question[] => STATIC_QS;

/** Does the concept have enough local questions for placement, practice and a module check? */
export const hasLocalQuestions = (conceptId: string): boolean => Boolean(GENERATORS[conceptId]?.length) || staticFor(conceptId).length >= 6;

/**
 * One question for a concept at a difficulty, from local content (generated or hand-written).
 * Avoids ids in `exclude`; falls back to the nearest difficulty, then repeats rather than failing.
 */
export function localQuestion(conceptId: string, diff: Diff, rng: Rng = Math.random, exclude: readonly string[] = []): Question | null {
  const k = concept(conceptId);
  if (!k) return null;
  const skip = new Set(exclude);
  const gens = GENERATORS[conceptId];
  if (gens?.length) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const g = gens[Math.floor(rng() * gens.length)] as (typeof gens)[number];
      const raw = g(diff, rng);
      const r = realise(raw, rng);
      if (!r) continue;
      const id = `g-${conceptId}-${hash(raw.q)}`;
      if (skip.has(id) && attempt < 11) continue;
      return { id, subject: k.subject, topic: k.name, concept: conceptId, level: diff, q: raw.q, options: r.options, answer: raw.a, why: raw.why, source: 'bank', ...(k.subject !== 'English' ? { work: /\d/.test(raw.q) } : {}) };
    }
  }
  const pool = staticFor(conceptId);
  if (!pool.length) return null;
  const near = (list: Question[]): Question | undefined => {
    const fresh = list.filter((q) => !skip.has(q.id));
    const use = fresh.length ? fresh : list;
    const best = Math.min(...use.map((q) => Math.abs(q.level - diff)));
    const c = use.filter((q) => Math.abs(q.level - diff) === best);
    return c[Math.floor(rng() * c.length)];
  };
  return near(pool) ?? null;
}

/** n distinct local questions for a concept, easiest first (module check, practice). */
export function localSet(conceptId: string, n: number, rng: Rng = Math.random, exclude: readonly string[] = []): Question[] {
  const out: Question[] = [];
  const used = [...exclude];
  const diffs: Diff[] = [1, 1, 2, 2, 3, 2, 3, 3, 1, 2];
  for (let i = 0; out.length < n && i < n * 4; i++) {
    const q = localQuestion(conceptId, diffs[i % diffs.length] as Diff, rng, used);
    if (q && !out.some((o) => o.id === q.id)) { out.push(q); used.push(q.id); }
  }
  return out.sort((a, b) => a.level - b.level);
}

export { mulberry32, dedupe };
