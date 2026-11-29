import type { Level, Pool, Question, Subject } from './types';

/** Authoring row: the correct answer is written once, plus exactly three wrong options. */
export type Row = [topic: string, level: Level, q: string, correct: string, wrong: [string, string, string], why: string];
/** Module-quiz row: the topic is the module title, added by `withTopic`. */
export type MRow = [level: Level, q: string, correct: string, wrong: [string, string, string], why: string];

export const withTopic = (topic: string, rows: MRow[]): Row[] =>
  rows.map(([l, q, a, w, y]): Row => [topic, l, q, a, w, y]);

/**
 * Turns rows into Questions. The correct option is inserted at a fixed, id-derived position
 * (no randomness), so the answer is always one of the four options and the bank is stable.
 */
export function build(subject: Subject, pool: Pool, prefix: string, rows: Row[], module?: string): Question[] {
  return rows.map(([topic, level, q, correct, wrong, why], i) => {
    const options: string[] = [...wrong];
    options.splice((i + prefix.length) % 4, 0, correct);
    const out: Question = {
      id: `${prefix}${String(i + 1).padStart(2, '0')}`,
      subject, topic, level, q, options, answer: correct, why, source: 'bank', pool,
    };
    if (module) out.module = module;
    if ((subject === 'Mathematics' || subject === 'Physics') && /\d/.test(q)) out.work = true;
    return out;
  });
}
