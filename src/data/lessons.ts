import { concept } from './concepts';

/**
 * A module (one concept) is at most 10 lessons: warm-up, idea, worked example, practice, review, check.
 * The skeleton and the base text always come from the concept map (works offline). An optional AI
 * `Draft` (validated by code, cached; see ai/lessonDraft.ts) adds wording and a second example.
 */
export type LessonKind = 'warmup' | 'idea' | 'example' | 'practice' | 'review' | 'check';

export interface Lesson {
  n: number;
  kind: LessonKind;
  title: string;
  body: string[];
  /** Questions in the quiz for practice, review and check lessons (0 for reading lessons). */
  count: number;
  /** Correct answers needed to pass. */
  pass: number;
}

export interface Draft { explain: string; another: string; watchOut: string }

export const lessonCount = (id: string): number => Math.min(10, concept(id)?.lessons ?? 0);

/** Pass mark for the "Test me on this" test at the end of a reading lesson: every answer must be right. */
export const LESSON_TEST_PASS = 5;

export const QUIZ: Record<'practice' | 'review' | 'check' | 'lesson', { count: number; pass: number; diffs: Array<1 | 2 | 3> }> = {
  practice: { count: 3, pass: 2, diffs: [1, 2, 2] },
  review: { count: 4, pass: 3, diffs: [2, 2, 3, 2] },
  check: { count: 5, pass: 4, diffs: [1, 2, 2, 3, 3] },
  lesson: { count: 5, pass: LESSON_TEST_PASS, diffs: [1, 1, 2, 2, 3] },
};

export function lessonsFor(id: string, draft: Draft | null = null): Lesson[] {
  const c = concept(id);
  if (!c) return [];
  const L = lessonCount(id);
  const need = c.prereq.map((p) => concept(p)?.name).filter((x): x is string => Boolean(x));
  const out: Lesson[] = [];
  const read = (kind: LessonKind, title: string, body: string[]): void => { out.push({ n: out.length + 1, kind, title, body, count: 0, pass: 0 }); };
  read('warmup', 'Get ready', [
    need.length ? `${c.name} builds on: ${need.join(', ')}.` : `${c.name} is a starting point: you do not need anything else first.`,
    need.length ? 'If one of these feels shaky, revise it first. KOVA has already put the ones you need in your plan.' : 'Take your time and ask KOVA AI if a word is new.',
  ]);
  read('idea', 'The key idea', [c.idea, ...(draft ? [draft.explain, `Watch out: ${draft.watchOut}`] : [])]);
  read('example', 'A worked example', [c.example, ...(draft ? [`Another example: ${draft.another}`] : [])]);
  const practice = Math.max(0, L - 5);
  for (let i = 1; i <= practice; i++) {
    const q = QUIZ.practice;
    out.push({ n: out.length + 1, kind: 'practice', title: practice > 1 ? `Practice ${i} of ${practice}` : 'Practice', body: ['Answer these questions. You need 2 out of 3 to move on. Wrong answers show you why.'], count: q.count, pass: q.pass });
  }
  const r = QUIZ.review, k = QUIZ.check;
  out.push({ n: out.length + 1, kind: 'review', title: 'Review', body: ['A mixed set that goes a little harder. You need 3 out of 4.'], count: r.count, pass: r.pass });
  out.push({ n: out.length + 1, kind: 'check', title: 'Module check', body: [`Show that you understand ${c.name}. You need 4 out of 5. Pass and the next module opens.`], count: k.count, pass: k.pass });
  return out;
}
