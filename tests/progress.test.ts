import { beforeEach, describe, expect, it } from 'vitest';
import { pickConceptQuestion, quizSet } from '../src/ai/conceptQuestions';
import { parseConceptQuestions, parseDraft, sumsAreRight } from '../src/ai/schemas';
import { pickFromBank, quizQuestions } from '../src/ai/questions';
import { evaluateAwards } from '../src/core/awards';
import { newDiag, nextProbe, record, summarize } from '../src/core/diagnose';
import { applyPlacement, completeLesson, lessonsDone, mySubjects, nextLesson, passModule, planOf, remaining, resumeSubject, windowOf } from '../src/core/progress';
import { S } from '../src/core/state';
import { CONCEPTS, concept, conceptsOf } from '../src/data/concepts';
import { mulberry32 } from '../src/data/generators';
import { lessonCount, lessonsFor, LESSON_TEST_PASS, QUIZ } from '../src/data/lessons';
import { pool } from '../src/data/bank';
import { MODULES } from '../src/data/curriculum';
import { daysUntil } from '../src/screens/home';

beforeEach(() => {
  S.pl = {}; S.mastery = {}; S.lp = {}; S.subj = []; S.mins = 30;
  Object.assign(S.aw, { best: 1, perfect: 0, explain: 0, comeback: 0, placed: 0, passed: [], fails: {}, dates: {}, fresh: [], latest: null });
});

describe('modules and lessons', () => {
  it('every module has at most 10 lessons, ends with a check, and starts with a warm-up', () => {
    for (const c of CONCEPTS) {
      const ls = lessonsFor(c.id);
      expect(ls.length, c.id).toBe(lessonCount(c.id));
      expect(ls.length).toBeLessThanOrEqual(10);
      expect(ls.map((l) => l.n)).toEqual(ls.map((_, i) => i + 1));
      expect(ls[0]!.kind).toBe('warmup');
      expect(ls.at(-1)!.kind).toBe('check');
      expect(ls.at(-2)!.kind).toBe('review');
      expect(ls.at(-1)!.count).toBe(QUIZ.check.count);
    }
  });
  it('a module of 10 lessons is about a week at 30 minutes a day (lesson = 20 minutes)', () => {
    const ten = CONCEPTS.find((c) => c.lessons === 10);
    expect(ten).toBeDefined();
    expect(lessonsFor(ten!.id).filter((l) => l.kind === 'practice')).toHaveLength(5);
  });
  it('every concept has local questions for every difficulty (placement works offline)', () => {
    for (const c of CONCEPTS) {
      for (const d of [1, 2, 3] as const) {
        const q = pickConceptQuestion(c.id, d, [], mulberry32(d));
        expect(q, `${c.id} d${d}`).not.toBeNull();
        expect(q!.options).toContain(q!.answer);
        expect(q!.concept).toBe(c.id);
      }
      for (const kind of ['practice', 'review', 'check'] as const) {
        expect(quizSet(c.id, kind, [], mulberry32(3)).length, `${c.id} ${kind}`).toBeGreaterThanOrEqual(QUIZ[kind].pass);
      }
    }
  });
});

describe('progress through a plan', () => {
  it('lessons unlock one by one and a passed check masters the module and moves the plan on', () => {
    const first = planOf('Mathematics')[0]!.id;
    expect(first).toBe('m-number');
    expect(nextLesson(first)).toBe(1);
    completeLesson(first, 1); completeLesson(first, 3); // out of order: counts the furthest
    expect(lessonsDone(first)).toBe(3);
    expect(nextLesson(first)).toBe(4);
    expect(passModule(first)).toBe(true);
    expect(passModule(first)).toBe(false);
    expect(lessonsDone(first)).toBe(lessonCount(first));
    expect(planOf('Mathematics')[0]!.id).not.toBe(first);
    expect(S.aw.passed).toEqual([first]);
  });

  it('the window shows this week and the next two, never the whole track', () => {
    const w = windowOf('Mathematics');
    expect(w.now).not.toBeNull();
    expect(w.next).toHaveLength(2);
    expect(w.more).toBe(remaining('Mathematics') - 3);
  });

  it('a placement fills in mastery; later learning is never undone by a re-placement', () => {
    const d = newDiag('Mathematics');
    const rng = mulberry32(2);
    for (let i = 0; i < 40; i++) { const p = nextProbe(d, rng); if (!p) break; record(d, p, concept(p.concept)!.tier <= 2); }
    const pl = summarize(d, false);
    applyPlacement(pl);
    expect(S.pl['Mathematics']).toBe(pl);
    const before = planOf('Mathematics').map((x) => x.id);
    expect(before.length).toBeLessThan(conceptsOf('Mathematics').length);
    const target = before[0]!;
    passModule(target);
    applyPlacement({ ...pl, status: { ...pl.status, [target]: 'gap' } });
    expect(S.mastery[target]).toBe('mastered');
  });

  it('my subjects: placed, else chosen, else Mathematics; resume skips finished tracks', () => {
    expect(mySubjects()).toEqual(['Mathematics']);
    S.subj = ['English', 'Physics'];
    expect(mySubjects()).toEqual(['Physics', 'English']);
    const e = newDiag('English'), m = newDiag('Mathematics');
    S.pl = { English: summarize(e, true), Mathematics: summarize(m, true) };
    expect(mySubjects()).toEqual(['Mathematics', 'English']);
    for (const c of conceptsOf('Mathematics')) S.mastery[c.id] = 'mastered';
    expect(resumeSubject()).toBe('English');
  });

  it('old saved placements (no confidence) are dropped on load', async () => {
    const { load, KEY } = await import('../src/core/state');
    const store: Record<string, string> = { [KEY]: JSON.stringify({ pl: { English: { subject: 'English', level: 2, asked: 3, strengths: [], gaps: [], start: 0, skipped: false } }, mins: 99 }) };
    (globalThis as unknown as { localStorage: Pick<Storage, 'getItem' | 'setItem'> }).localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
    load();
    expect(S.pl['English']).toBeUndefined();
    expect(S.mins).toBe(30);
  });
});

describe('awards', () => {
  it('unlocks once, records the date, and never re-awards', () => {
    passModule('m-number');
    expect(evaluateAwards()).toEqual(['first:1']);
    expect(evaluateAwards()).toEqual([]);
    expect(S.aw.latest?.n).toBe('First module mastered');
    passModule('m-addsub');
    expect(evaluateAwards()).toEqual(['lessons:2']);
  });
  it('track finished needs every module understood and at least one check passed', () => {
    for (const c of conceptsOf('English')) S.mastery[c.id] = 'inferred';
    expect(evaluateAwards()).not.toContain('track:1');
    passModule('e-nouns');
    expect(evaluateAwards()).toContain('track:1');
  });
});

describe('AI output checks', () => {
  const good = { topic: 'Linear equations', q: 'Solve 3x + 4 = 19', options: ['x = 5', 'x = 3', 'x = 7', 'x = 15'], answer: 'x = 5', why: 'Take 4 from both sides then divide by 3.', expr: '(19-4)/3' };
  it('concept questions: the answer is recomputed by code and the topic must be the concept', () => {
    const c = concept('a-lineq')!;
    const ok = parseConceptQuestions(JSON.stringify({ questions: [{ ...good, answer: '5', options: ['5', '3', '7', '15'] }] }), c, 2, 3);
    expect(ok.questions).toHaveLength(1);
    expect(ok.questions[0]).toMatchObject({ concept: 'a-lineq', level: 2, source: 'ai' });
    const wrong = parseConceptQuestions(JSON.stringify({ questions: [{ ...good, answer: '3', options: ['5', '3', '7', '15'] }] }), c, 2, 3);
    expect(wrong.questions).toHaveLength(0);
    const off = parseConceptQuestions(JSON.stringify({ questions: [{ ...good, topic: 'Fractions', answer: '5', options: ['5', '3', '7', '15'] }] }), c, 2, 3);
    expect(off.rejected).toContain('unknown topic');
  });
  it('lesson drafts: wrong sums, markup and emoji are rejected', () => {
    const d = { explain: 'Do the same thing to both sides.', another: 'Solve 2x = 12: 12 / 2 = 6, so x = 6.', watchOut: 'Do not change only one side.' };
    expect(parseDraft(JSON.stringify(d))).toEqual(d);
    expect(parseDraft(JSON.stringify({ ...d, another: 'Solve 2x = 12: 12 / 2 = 7, so x = 7.' }))).toBeNull();
    expect(parseDraft(JSON.stringify({ ...d, explain: '<b>Do</b> the same thing to both sides.' }))).toBeNull();
    expect(parseDraft(JSON.stringify({ ...d, watchOut: 'Do not change only one side 😀 ok' }))).toBeNull();
    expect(parseDraft('not json')).toBeNull();
    expect(sumsAreRight('3 + 4 = 7 and 12 x 7 = 84 and 9 ÷ 3 = 3')).toBe(true);
    expect(sumsAreRight('3 + 4 = 8')).toBe(false);
  });
});

describe('question bank (kept for General Knowledge and the game)', () => {
  it('module quizzes give 5 distinct questions, easiest first', () => {
    for (const m of MODULES) {
      const qs = quizQuestions(m.id);
      expect(new Set(qs.map((q) => q.id)).size).toBe(5);
      expect(qs.map((q) => q.level)).toEqual([...qs.map((q) => q.level)].sort());
    }
  });
  it('pickFromBank prefers the level, excludes used ids, falls back to nearby levels', () => {
    const q = pickFromBank({ subject: 'Physics', level: 4, n: 5, rng: () => 0.5 });
    expect(q.every((x) => x.level === 4 && x.pool === 'placement')).toBe(true);
    const ex = q.map((x) => x.id);
    expect(pickFromBank({ subject: 'Physics', level: 4, n: 5, exclude: ex }).some((x) => ex.includes(x.id))).toBe(false);
    const all = pool('Physics', 'placement', 5).map((x) => x.id);
    expect(pickFromBank({ subject: 'Physics', level: 5, n: 1, exclude: all })[0]?.level).toBe(4);
  });
});

describe('days until a test', () => {
  const now = new Date(2026, 10, 27, 15, 0);
  it('counts calendar days', () => {
    expect(daysUntil('2026-11-27', now)).toBe(0);
    expect(daysUntil('2026-11-28', now)).toBe(1);
    expect(daysUntil('2027-01-05', now)).toBe(39);
    expect(daysUntil('2026-11-20', now)).toBe(-7);
    expect(daysUntil('', now)).toBeNull();
  });
});

describe('lesson test ("Test me on this")', () => {
  it('is five questions and needs all five right', () => {
    expect(QUIZ.lesson.count).toBe(5);
    expect(LESSON_TEST_PASS).toBe(5);
    expect(QUIZ.lesson.diffs.length).toBe(5);
  });
});
