import type { Fail } from '../ai/hybrid';
import type { TutorCtx } from '../ai/prompts';
import { ancestors, concept, conceptsOf, type TrackSubject } from '../data/concepts';
import type { Question } from '../data/types';

/** Same comparison the quiz uses: lower case, no spaces or commas. */
export const norm = (x: string): string => x.toLowerCase().replace(/[\s,]/g, '');

const LETTERS = ['A', 'B', 'C', 'D'];

/** A practice question as chat text: the question, then lettered options. */
export function formatQuestion(q: Question): string {
  const opts = q.options?.length ? '\n' + q.options.map((o, i) => `${LETTERS[i]}) ${o}`).join('\n') : '';
  return q.q + opts + (q.options?.length ? '\nType the letter or the answer.' : '');
}

/** What the learner picked: a letter (a-d) maps to its option, otherwise the typed text. */
export function pickedText(q: Question, text: string): string {
  const t = text.trim();
  const m = /^\(?([a-d])\)?\.?$/i.exec(t);
  if (m && q.options?.length) return q.options[(m[1] as string).toUpperCase().charCodeAt(0) - 65] ?? t;
  return t;
}

/** Correctness is decided here by fixed rules, never by the model. */
export const isCorrect = (q: Question, text: string): boolean => norm(pickedText(q, text)) === norm(q.answer);

/** Does a short message look like an answer to the open question (not a new question or command)? */
export function looksLikeAnswer(q: Question, text: string): boolean {
  const t = text.trim();
  if (!t || /\?/.test(t) || /^(how|what|why|can|could|help|explain|hi|hello|next|practice|another|similar|skip)\b/i.test(t)) return false;
  if (/^\(?[a-d]\)?\.?$/i.test(t)) return true;
  return t.length <= Math.max(40, q.answer.length + 20);
}

/** A friendly message for each AI failure category. Never shows technical detail. */
export function failMessage(e: Fail | undefined): string {
  switch (e) {
    case 'offline': return 'You seem to be offline, so I cannot write a new answer right now.';
    case 'rate-limit': return 'KOVA AI is busy right now. Please wait a minute and try again.';
    case 'unsupported': return 'This browser cannot run KOVA AI here. Chrome on a computer works best.';
    case 'timeout': return 'That took too long. Please try again.';
    case 'no-keys': return 'KOVA AI is not switched on in this copy of the app, but practice questions still work.';
    default: return 'KOVA AI could not answer just now.';
  }
}

/* ---------- what the tutor knows about the learner (A1) ---------- */

export interface LastAnswer { q: string; answer: string; picked: string; ok: boolean; /** The question author's tag for the picked wrong option, if it has one. */ trap?: string }
export interface TutorCtxInput {
  /** The chat INCLUDING the message being answered now (it is left out of `recent`). */
  chat: ReadonlyArray<{ role: 'me' | 'ai'; text: string }>;
  conceptId: string;
  mastery: Record<string, string | undefined>;
  subjects: readonly TrackSubject[];
  last: LastAnswer | null;
  pend: Question | null;
}

const weak = (s: string | undefined): boolean => s === 'gap' || s === 'shaky';
const good = (s: string | undefined): boolean => s === 'mastered' || s === 'inferred';

/** Pure: builds the tutor's context from placement results and the chat. Concept NAMES only; learner text is quoted later by the prompt. */
export function buildTutorCtx(i: TutorCtxInput): TutorCtx {
  const mine = i.subjects.flatMap((s) => conceptsOf(s));
  // Most foundational gaps first: that is where the chain breaks.
  const struggles = mine.filter((c) => weak(i.mastery[c.id])).sort((a, b) => a.tier - b.tier).slice(0, 4).map((c) => c.name);
  const knows = mine.filter((c) => good(i.mastery[c.id])).sort((a, b) => b.tier - a.tier).slice(0, 3).map((c) => c.name);
  const c = i.conceptId ? concept(i.conceptId) : undefined;
  const focus = c ? {
    name: c.name,
    idea: c.idea,
    missing: ancestors(c.id).filter((a) => weak(i.mastery[a])).map((a) => concept(a)).filter((x): x is NonNullable<typeof x> => Boolean(x)).sort((a, b) => a.tier - b.tier).slice(0, 2).map((x) => x.name),
  } : undefined;
  const earlier = i.chat.length && i.chat[i.chat.length - 1]?.role === 'me' ? i.chat.slice(0, -1) : i.chat;
  const ctx: TutorCtx = { struggles, knows, recent: earlier.slice(-3).map((m) => ({ role: m.role, text: m.text })) };
  if (focus) ctx.focus = focus;
  if (i.last) ctx.last = i.last;
  if (i.pend) ctx.open = i.pend.q;
  return ctx;
}
