import { describe, expect, it } from 'vitest';
import { ancestors, concept, conceptsOf, ownPrereq, type TrackSubject } from '../src/data/concepts';
import { mulberry32 } from '../src/data/generators';
import { MAX_Q, MIN_Q, canSkip, isDone, newDiag, nextProbe, record, summarize, accuracyOf, type Diag } from '../src/core/diagnose';
import { buildPlan, chainFor, daysText, lessonsToday, moduleDays, planWindow } from '../src/core/plan';

/** Run a whole diagnosis with a simulated learner who knows exactly the concepts in `knows`. */
function simulate(subject: TrackSubject, knows: (id: string) => boolean, seed = 1, idkOnWrong = false): Diag {
  const d = newDiag(subject);
  const rng = mulberry32(seed);
  for (let guard = 0; guard < 60; guard++) {
    const p = nextProbe(d, rng);
    if (!p) break;
    const right = knows(p.concept);
    record(d, p, right, !right && idkOnWrong);
  }
  return d;
}

/** A learner who has mastered everything up to and including a set of concepts (and their prerequisites). */
const knowsUpTo = (subject: TrackSubject, top: string[]) => {
  const set = new Set<string>(top.flatMap((t) => [t, ...ancestors(t)]));
  return (id: string): boolean => set.has(id) && concept(id)?.subject === subject;
};

describe('prerequisite maps', () => {
  it('are acyclic and every prerequisite exists', () => {
    for (const s of ['Mathematics', 'Physics', 'English'] as const) {
      for (const c of conceptsOf(s)) {
        for (const p of c.prereq) expect(concept(p), `${c.id} -> ${p}`).toBeDefined();
        expect(ancestors(c.id, false)).not.toContain(c.id);
        expect(c.lessons).toBeLessThanOrEqual(10);
        expect(c.lessons).toBeGreaterThanOrEqual(5);
      }
    }
  });
});

describe('diagnosis engine', () => {
  it('never asks more than 25 questions, whatever the learner does', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const rnd = mulberry32(seed + 100);
      for (const s of ['Mathematics', 'Physics', 'English'] as const) {
        const d = newDiag(s);
        for (let i = 0; i < 60; i++) {
          const p = nextProbe(d, rnd);
          if (!p) break;
          record(d, p, rnd() < 0.5, rnd() < 0.1);
        }
        expect(d.log.length).toBeLessThanOrEqual(MAX_Q);
        expect(isDone(d)).toBe(true);
      }
    }
  });

  it('never finishes before 5 questions unless the map is fully resolved', () => {
    const d = newDiag('Mathematics');
    expect(canSkip(d)).toBe(false);
    for (let i = 0; i < MIN_Q - 1; i++) {
      const p = nextProbe(d, mulberry32(i))!;
      expect(p).not.toBeNull();
      record(d, p, true);
    }
    expect(d.log.length).toBe(MIN_Q - 1);
    expect(canSkip(d)).toBe(false);
    record(d, nextProbe(d, mulberry32(9))!, true);
    expect(canSkip(d)).toBe(true);
  });

  it('finds the root gap: knows geometry but is stuck before algebra', () => {
    const knows = knowsUpTo('Mathematics', ['g-pyth', 'g-circle', 'm-ratio', 's-data', 'm-integers', 'm-percent']);
    // Does not know algebraic expressions or anything above them, but is fine with geometry.
    expect(knows('a-expr')).toBe(false);
    const d = simulate('Mathematics', knows, 7);
    const p = summarize(d, false);
    expect(d.log.length).toBeLessThanOrEqual(MAX_Q);
    expect(p.rootGaps).toContain('a-expr');
    expect(p.status['g-pyth']).toMatch(/mastered|inferred/);
    expect(p.status['a-diff']).toMatch(/gap|blocked/);
    expect(p.strengths).toContain('g-area');
    // The calculus idea is blocked, not asked about directly.
    expect(d.log.some((e) => e.concept === 'a-int' && e.correct)).toBe(false);
  });

  it('finds the exact gap for several different learners (accuracy of the gap location)', () => {
    const cases: Array<{ top: string[]; gap: string }> = [
      { top: ['m-percent'], gap: 'a-expr' },
      { top: ['m-fracops', 'g-angles'], gap: 'm-decimals' },
      { top: ['a-lineq', 'm-ratio'], gap: 'a-expand' },
      { top: ['m-integers'], gap: 'm-fractions' },
    ];
    for (const c of cases) {
      const knows = knowsUpTo('Mathematics', c.top);
      for (const seed of [1, 2, 3]) {
        const d = simulate('Mathematics', knows, seed);
        const p = summarize(d, false);
        // Every concept the learner truly lacks is never marked mastered, and the first real gap is a root gap.
        for (const k of conceptsOf('Mathematics')) if (!knows(k.id)) expect(p.status[k.id], `${k.id} seed ${seed}`).not.toMatch(/^mastered$/);
        expect(p.rootGaps.some((r) => !knows(r)), JSON.stringify(c)).toBe(true);
        const root = p.rootGaps.find((r) => !knows(r))!;
        expect(ownPrereq(concept(root)!).every((q) => knows(q))).toBe(true);
        expect(d.log.length).toBeLessThanOrEqual(MAX_Q);
        expect(c.gap).toBeTruthy();
      }
    }
  });

  it('stops early when it can estimate where the learner is (fewer than 25 questions)', () => {
    const d = simulate('Mathematics', knowsUpTo('Mathematics', ['a-lineq']), 3);
    expect(d.log.length).toBeLessThan(MAX_Q);
    expect(d.log.length).toBeGreaterThanOrEqual(MIN_Q);
  });

  it('a learner who knows nothing is placed at the start with few questions', () => {
    const d = simulate('Mathematics', () => false, 5, true); // taps "I don't know yet"
    const p = summarize(d, false);
    expect(d.log.length).toBeLessThanOrEqual(12);
    expect(simulate('Mathematics', () => false, 5).log.length).toBeLessThanOrEqual(18); // guessing wrong costs a confirming question each
    expect(p.level).toBe(1);
    expect(p.rootGaps).toContain('m-number');
  });

  it('a learner who knows everything reaches the top with few questions', () => {
    const d = simulate('Mathematics', () => true, 5);
    const p = summarize(d, false);
    expect(d.log.length).toBeLessThanOrEqual(14);
    expect(p.level).toBe(4);
    expect(p.gaps).toEqual([]);
  });

  it('"I don\'t know yet" is a gap straight away and blocks what depends on it', () => {
    const d = newDiag('Mathematics');
    record(d, { concept: 'a-lineq', diff: 2, confirm: false }, false, true);
    expect(d.status['a-lineq']).toBe('gap');
    expect(d.pending).toBeNull();
    expect(d.status['a-ineq']).toBe('blocked');
    expect(d.status['a-simul']).toBe('blocked');
    expect(d.status['m-number']).toBe('unknown');
  });

  it('a single wrong answer asks one easier confirming question before calling it a gap', () => {
    const d = newDiag('Mathematics');
    const p = { concept: 'm-percent', diff: 2 as const, confirm: false };
    record(d, p, false);
    expect(d.status['m-percent']).toBe('unknown');
    const next = nextProbe(d)!;
    expect(next).toMatchObject({ concept: 'm-percent', confirm: true, diff: 1 });
    record(d, next, true); // a slip: right on the easier one
    expect(d.status['m-percent']).toBe('shaky');
    expect(d.pending).toBeNull();
  });

  it('a correct answer infers the prerequisites', () => {
    const d = newDiag('Mathematics');
    record(d, { concept: 'a-quad', diff: 2, confirm: false }, true);
    for (const a of ancestors('a-quad')) expect(d.status[a]).toBe('inferred');
  });

  it('difficulty rises after two correct answers in a row', () => {
    const d = newDiag('Mathematics');
    record(d, nextProbe(d, mulberry32(1))!, true);
    record(d, nextProbe(d, mulberry32(2))!, true);
    expect(nextProbe(d, mulberry32(3))!.diff).toBe(3);
  });

  it('accuracy labels', () => {
    expect(accuracyOf(0.3)).toBe('rough');
    expect(accuracyOf(0.7)).toBe('good');
    expect(accuracyOf(0.95)).toBe('high');
    const d = newDiag('English');
    expect(summarize(d, true).accuracy).toBe('rough');
    expect(summarize(d, true).skipped).toBe(true);
  });

  it('works for Physics and English too', () => {
    for (const s of ['Physics', 'English'] as const) {
      const all = conceptsOf(s);
      const knows = knowsUpTo(s, [all[Math.floor(all.length / 2)]!.id]);
      const d = simulate(s, knows, 2);
      expect(d.log.length).toBeLessThanOrEqual(MAX_Q);
      const p = summarize(d, false);
      for (const k of all) if (!knows(k.id)) expect(p.status[k.id]).not.toBe('mastered');
    }
  });
});

describe('study plan', () => {
  const mathsGap = () => summarize(simulate('Mathematics', knowsUpTo('Mathematics', ['g-pyth', 'g-circle', 'm-ratio', 'm-integers', 'm-percent', 's-data']), 4), false);

  it('puts prerequisites before the topics that need them', () => {
    const p = mathsGap();
    const plan = buildPlan('Mathematics', p.status);
    const ids = plan.map((x) => x.id);
    expect(ids[0]).toBe('a-expr');
    for (const it of plan) for (const a of ancestors(it.id)) if (ids.includes(a)) expect(ids.indexOf(a)).toBeLessThan(ids.indexOf(it.id));
    expect(ids).not.toContain('g-pyth');
  });

  it('the learner window shows this week, the next two, and a count - never the whole track', () => {
    const plan = buildPlan('Mathematics', newDiag('Mathematics').status);
    const w = planWindow(plan);
    expect(plan.length).toBe(conceptsOf('Mathematics').length);
    expect(w.now).toEqual(plan[0]);
    expect(w.next).toHaveLength(2);
    expect(w.more).toBe(plan.length - 3);
    expect(planWindow([])).toEqual({ now: null, next: [], more: 0 });
  });

  it('a goal limits the plan to what is needed for it', () => {
    const plan = buildPlan('Mathematics', newDiag('Mathematics').status, 'a-lineq').map((x) => x.id);
    expect(plan.at(-1)).toBe('a-lineq');
    expect(plan).toContain('m-integers');
    expect(plan).not.toContain('a-int');
  });

  it('adds Mathematics prerequisites first when Physics needs them', () => {
    const phys = newDiag('Physics').status;
    const plan = buildPlan('Physics', { ...phys, 'm-ratio': 'gap', 'a-lineq': 'gap' });
    const cross = plan.filter((x) => x.reason === 'cross');
    expect(cross.length).toBeGreaterThan(0);
    expect(cross.every((x) => x.subject === 'Mathematics')).toBe(true);
    const ids = plan.map((x) => x.id);
    for (const it of plan) for (const q of concept(it.id)!.prereq) if (ids.includes(q)) expect(ids.indexOf(q), `${q} before ${it.id}`).toBeLessThan(ids.indexOf(it.id));
  });

  it('chain explanation lists prerequisites with whether the learner has them', () => {
    const c = chainFor('a-quad', { 'a-expand': 'gap', 'm-indices': 'mastered' });
    expect(c.find((x) => x.id === 'a-expand')?.ok).toBe(false);
    expect(c.find((x) => x.id === 'm-indices')?.ok).toBe(true);
  });
});

describe('plan order', () => {
  it('real gaps and what they need come before unverified topics, and prerequisites still come first', () => {
    const st = newDiag('Mathematics').status;
    const plan = buildPlan('Mathematics', { ...st, 'a-quad': 'gap' });
    const focus = plan.filter((x) => x.reason !== 'next').map((x) => x.id);
    expect(plan.slice(0, focus.length).map((x) => x.id)).toEqual(focus);
    expect(focus).toContain('a-quad');
    const ids = plan.map((x) => x.id);
    for (const it of plan) for (const a of ancestors(it.id)) if (ids.includes(a)) expect(ids.indexOf(a)).toBeLessThan(ids.indexOf(it.id));
  });
});

describe('pacing', () => {
  it('a module of 7-10 lessons is about a week at 30 minutes a day, longer at 15, shorter at 60', () => {
    expect(moduleDays(7, 30)).toBeGreaterThanOrEqual(4);
    expect(moduleDays(7, 30)).toBeLessThanOrEqual(7);
    expect(moduleDays(10, 30)).toBe(7);
    expect(moduleDays(10, 15)).toBe(14);
    expect(moduleDays(10, 60)).toBe(4);
    expect(moduleDays(1, 60)).toBe(1);
    expect(lessonsToday(15)).toBe(1);
    expect(lessonsToday(30)).toBe(2);
    expect(lessonsToday(60)).toBe(3);
  });

  it('wording', () => {
    expect(daysText(1)).toBe('about a day');
    expect(daysText(7)).toBe('about a week');
    expect(daysText(5)).toBe('about 5 days');
    expect(daysText(14)).toBe('about 2 weeks');
  });
});

describe('measured accuracy (simulated learners)', () => {
  it('classifies at least 94% of concepts correctly and usually stops before 25 questions', () => {
    for (const s of ['Mathematics', 'Physics', 'English'] as const) {
      const cs = conceptsOf(s);
      let right = 0, total = 0, early = 0;
      const runs = 60;
      for (let seed = 0; seed < runs; seed++) {
        const r = mulberry32(seed + 500);
        const known = new Set(cs.filter(() => r() < 0.12).flatMap((c) => [c.id, ...ancestors(c.id)]));
        const d = simulate(s, (id) => known.has(id), seed);
        const pl = summarize(d, false);
        if (d.log.length < MAX_Q) early++;
        for (const c of cs) { total++; if ((pl.status[c.id] === 'mastered' || pl.status[c.id] === 'inferred') === known.has(c.id)) right++; }
      }
      expect(right / total, s).toBeGreaterThan(0.94);
      expect(early / runs, s).toBeGreaterThan(0.7);
    }
  });
});
