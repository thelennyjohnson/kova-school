import haPack from './packs/ha/content.json';
import type { Locale } from '../core/languages';
import type { Question } from '../data/types';

interface DraftQuestion {
  q: string;
  options: string[];
  why: string;
  /** Hash of the English source used when this draft was produced. */
  h: string;
}

interface HausaPack { questions: Record<string, DraftQuestion> }

const ha = haPack as HausaPack;

/** Number of Hausa question drafts shipped with the app. Useful for release checks. */
export const hausaQuestionCount = Object.keys(ha.questions).length;

/**
 * Returns a presentation-only version of a bank question in the selected locale.
 * The original answer is mapped by option index, so grading remains tied to KOVA's
 * vetted English bank rather than trusting translated answer text.
 */
export function localizeQuestion(question: Question, locale: Locale): Question {
  if (locale !== 'ha') return question;
  const draft = ha.questions[question.id];
  if (!draft || !question.options?.length || draft.options.length !== question.options.length) return question;
  const answerIndex = question.options.indexOf(question.answer);
  if (answerIndex < 0 || !draft.options[answerIndex]) return question;
  return { ...question, q: draft.q, options: [...draft.options], answer: draft.options[answerIndex], why: draft.why };
}

/** Whether this exact question has a Hausa draft. */
export const hasHausaQuestion = (id: string): boolean => Boolean(ha.questions[id]);
