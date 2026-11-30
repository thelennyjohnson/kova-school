import { describe, expect, it } from 'vitest';
import { ancestors, CONCEPTS, concept, conceptsOf, crossPrereq, descendants, ownPrereq, topoOrder } from '../src/data/concepts';
import { hasLocalQuestions, localQuestion, localSet, staticFor } from '../src/data/conceptBank';
import { GENERATORS, mulberry32, realise, type Diff } from '../src/data/generators';

describe('concept graph', () => {
  it('has unique ids and every prerequisite exists', () => {
    expect(new Set(CONCEPTS.map((c) => c.id)).size).toBe(CONCEPTS.length);
    for (const c of CONCEPTS) for (const p of c.prereq) expect(concept(p), `${c.id} -> ${p}`).toBeDefined();
  });
  it('is acyclic and a concept is never in its own ancestry', () => {
    for (const c of CONCEPTS) expect(ancestors(c.id, false)).not.toContain(c.id);
  });
  it('tiers never go down along a prerequisite edge', () => {
    for (const c of CONCEPTS) for (const p of c.prereq) expect(concept(p)!.tier, `${p} before ${c.id}`).toBeLessThanOrEqual(c.tier);
  });
  it('modules have at most 10 lessons (the last is the module check) and at least 5', () => {
    for (const c of CONCEPTS) { expect(c.lessons).toBeLessThanOrEqual(10); expect(c.lessons).toBeGreaterThanOrEqual(5); }
  });
  it('every subject has a root and reaches tier 4', () => {
    for (const s of ['Mathematics', 'Physics', 'English'] as const) {
      const cs = conceptsOf(s);
      expect(cs.some((c) => ownPrereq(c).length === 0)).toBe(true);
      expect(Math.max(...cs.map((c) => c.tier))).toBe(4);
    }
  });
  it('cross-subject links only point from Physics to Mathematics', () => {
    for (const c of CONCEPTS) for (const p of crossPrereq(c)) { expect(c.subject).toBe('Physics'); expect(concept(p)!.subject).toBe('Mathematics'); }
  });
  it('ancestors / descendants / topoOrder agree', () => {
    expect(ancestors('a-int')).toEqual(expect.arrayContaining(['a-diff', 'a-graphs', 'a-lineq', 'a-expr']));
    expect(descendants('a-expr')).toEqual(expect.arrayContaining(['a-lineq', 'a-quad', 'a-diff']));
    const order = topoOrder(['a-diff', 'a-expr', 'a-graphs', 'a-lineq']);
    expect(order.indexOf('a-expr')).toBeLessThan(order.indexOf('a-lineq'));
    expect(order.indexOf('a-graphs')).toBeLessThan(order.indexOf('a-diff'));
  });
  it('the calculus-vs-geometry example holds: geometry does not depend on algebra', () => {
    expect(ancestors('g-circle')).not.toContain('a-expr');
    expect(ancestors('a-diff')).not.toContain('g-circle');
  });
});

describe('question content', () => {
  it('every concept has local questions at all three difficulties', () => {
    for (const c of CONCEPTS) {
      expect(hasLocalQuestions(c.id), c.id).toBe(true);
      for (const d of [1, 2, 3] as Diff[]) expect(localQuestion(c.id, d, mulberry32(d), []), `${c.id} d${d}`).not.toBeNull();
    }
  });
  it('hand-written concepts have at least 2 questions per difficulty, and valid shapes', () => {
    for (const c of CONCEPTS) {
      if (GENERATORS[c.id]) continue;
      const qs = staticFor(c.id);
      for (const d of [1, 2, 3]) expect(qs.filter((q) => q.level === d).length, `${c.id} d${d}`).toBeGreaterThanOrEqual(2);
      for (const q of qs) {
        expect(new Set(q.options).size, q.id).toBe(4);
        expect(q.options).toContain(q.answer);
        expect(q.why.length).toBeGreaterThan(3);
        expect(/\p{Extended_Pictographic}/u.test(q.q + q.why + q.options!.join(' '))).toBe(false);
      }
    }
  });
  it('generators: 4 distinct options including the answer, across many seeds and all difficulties', () => {
    for (const [id, gens] of Object.entries(GENERATORS)) {
      for (const g of gens) for (const d of [1, 2, 3] as Diff[]) for (let s = 1; s <= 250; s++) {
        const r = mulberry32(s * 7919 + d);
        const raw = g(d, r);
        const out = realise(raw, r);
        const tag = `${id} d${d} seed ${s}: ${raw.q} -> ${raw.a} | ${raw.w.join(' ; ')}`;
        expect(out, tag).not.toBeNull();
        expect(new Set(out!.options).size, tag).toBe(4);
        expect(out!.options, tag).toContain(raw.a);
        expect(raw.q + raw.a + raw.why, tag).not.toMatch(/NaN|undefined|Infinity|\[object/);
      }
    }
  }, 90_000);
  it('localSet returns distinct questions, easiest first', () => {
    for (const c of CONCEPTS) {
      const set = localSet(c.id, 5, mulberry32(3));
      expect(set.length, c.id).toBe(5);
      expect(new Set(set.map((q) => q.id)).size, c.id).toBe(5);
      expect(set.map((q) => q.level)).toEqual([...set.map((q) => q.level)].sort());
    }
  });
});
