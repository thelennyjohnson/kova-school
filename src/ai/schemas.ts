import { BANK } from '../data/bank';
import type { Concept } from '../data/concepts';
import type { Draft } from '../data/lessons';
import { modulesOf } from '../data/curriculum';
import type { Level, Question, Subject, Trap } from '../data/types';
import { evaluate, parseValue, sameValue } from './arith';

/** Topics the model must choose from: module titles, or the General Knowledge topics of the bank. */
export function topicsFor(subject: Subject): string[] {
  if (subject !== 'General Knowledge') return modulesOf(subject).map((m) => m.title);
  return [...new Set(BANK.filter((q) => q.subject === subject).map((q) => q.topic))].slice(0, 8);
}

/** Maths answers must be verifiable: the model also returns `expr`, which code evaluates. */
export const needsExpr = (subject: Subject): boolean => subject === 'Mathematics';

/** JSON Schema for structured output (used for both on-device `responseConstraint` and cloud `responseJsonSchema`). */
export function questionSchema(subject: Subject, n: number): Record<string, unknown> {
  const props: Record<string, object> = {
    topic: { type: 'string' },
    q: { type: 'string' },
    options: { type: 'array', items: { type: 'string' }, minItems: 4, maxItems: 4 },
    answer: { type: 'string' },
    why: { type: 'string' },
    expr: { type: 'string' },
    traps: { type: 'array', maxItems: 3, items: { type: 'object', properties: { option: { type: 'string' }, mistake: { type: 'string' } }, required: ['option', 'mistake'] } },
  };
  const required = ['topic', 'q', 'options', 'answer', 'why', ...(needsExpr(subject) ? ['expr'] : [])];
  return {
    type: 'object',
    properties: { questions: { type: 'array', minItems: 1, maxItems: n, items: { type: 'object', properties: props, required } } },
    required: ['questions'],
  };
}

const EMOJI = /\p{Extended_Pictographic}/u;
const norm = (x: string): string => x.toLowerCase().replace(/\s+/g, ' ').trim();

/** Small stable hash for ids (FNV-1a). */
export function hash(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}

export interface Reject { reason: string }

/** A misconception tag is a short plain phrase: no markup, no emoji, no wrong sums. */
const MISTAKE_MIN = 8, MISTAKE_MAX = 90;
const cleanMistake = (v: unknown): string | null => {
  if (typeof v !== 'string') return null;
  const t = v.trim().replace(/\s+/g, ' ').replace(/[.;:,]+$/, '');
  if (t.length < MISTAKE_MIN || t.length > MISTAKE_MAX || /[<>`*#_{}[\]]/.test(t) || EMOJI.test(t) || !sumsAreRight(t)) return null;
  return t.charAt(0).toLowerCase() + t.slice(1);
};

/**
 * Keep only tags that point at a real WRONG option (matched after trimming and lower-casing).
 * Anything else is dropped silently: bad tags never reject the question and never touch `answer`.
 * At most one tag per option, at most three in all.
 */
export function cleanTraps(raw: unknown, options: readonly string[], answer: string): Trap[] {
  if (!Array.isArray(raw)) return [];
  const out: Trap[] = [];
  for (const t of raw) {
    if (!t || typeof t !== 'object') continue;
    const o = (t as Record<string, unknown>)['option'];
    const mistake = cleanMistake((t as Record<string, unknown>)['mistake']);
    if (typeof o !== 'string' || !mistake) continue;
    const real = options.find((x) => norm(x) === norm(o));
    if (!real || norm(real) === norm(answer) || out.some((x) => x.option === real)) continue;
    out.push({ option: real, mistake });
    if (out.length === 3) break;
  }
  return out;
}

/** The tag for the option the learner picked, if the question has one. */
export const trapFor = (q: Pick<Question, 'traps'>, picked: string): string | null =>
  q.traps?.find((t) => norm(t.option) === norm(picked))?.mistake ?? null;

/** Validate ONE raw item from the model. Returns a Question, or the reason it was rejected. */
export function validateItem(raw: unknown, subject: Subject, level: Level, topics: readonly string[]): Question | Reject {
  if (!raw || typeof raw !== 'object') return { reason: 'not an object' };
  const o = raw as Record<string, unknown>;
  const str = (k: string, max: number): string | null => (typeof o[k] === 'string' && (o[k] as string).trim() && (o[k] as string).length <= max ? (o[k] as string).trim() : null);
  const topic = str('topic', 60), q = str('q', 240), answer = str('answer', 80), why = str('why', 300);
  if (!topic || !q || !answer || !why) return { reason: 'missing or too long field' };
  if (!topics.includes(topic)) return { reason: 'unknown topic' };
  if (!Array.isArray(o['options']) || o['options'].length !== 4 || o['options'].some((x) => typeof x !== 'string' || !x.trim() || x.length > 80)) return { reason: 'options must be 4 short strings' };
  const options = (o['options'] as string[]).map((x) => x.trim());
  if (new Set(options.map(norm)).size !== 4) return { reason: 'duplicate options' };
  if (options.filter((x) => norm(x) === norm(answer)).length !== 1) return { reason: 'answer must be exactly one of the options' };
  if ([q, why, ...options].some((x) => EMOJI.test(x))) return { reason: 'emoji' };

  const expr = typeof o['expr'] === 'string' ? o['expr'].trim() : '';
  if (needsExpr(subject) && !expr) return { reason: 'maths needs a checkable expression' };
  if (expr) {
    const v = evaluate(expr), a = parseValue(answer);
    if (v === null || a === null) return { reason: 'expression or answer not numeric' };
    if (!sameValue(v, a)) return { reason: 'answer does not match recomputed value' };
    // no other option may have the same numeric value (would make two right answers)
    const twins = options.filter((x) => norm(x) !== norm(answer)).some((x) => { const p = parseValue(x); return p !== null && sameValue(p, v); });
    if (twins) return { reason: 'two options have the right value' };
  }
  const out: Question = {
    id: `ai-${hash(subject + '|' + norm(q))}`,
    subject, topic, level, q, options, answer, why, source: 'ai',
  };
  if ((subject === 'Mathematics' || subject === 'Physics') && /\d/.test(q)) out.work = true;
  const traps = cleanTraps(o['traps'], options, answer);
  if (traps.length) out.traps = traps;
  return out;
}

/** Parse model text as JSON and validate every question; drops bad ones, duplicates and bank look-alikes. */
export function parseQuestions(text: string, subject: Subject, level: Level, n: number): { questions: Question[]; rejected: string[] } {
  const rejected: string[] = [];
  let data: unknown;
  try { data = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '')); } catch { return { questions: [], rejected: ['not JSON'] }; }
  const list = data && typeof data === 'object' ? (data as { questions?: unknown }).questions : undefined;
  if (!Array.isArray(list)) return { questions: [], rejected: ['no questions array'] };
  const topics = topicsFor(subject);
  const bankText = new Set(BANK.filter((b) => b.subject === subject).map((b) => norm(b.q)));
  const seen = new Set<string>();
  const questions: Question[] = [];
  for (const item of list.slice(0, n)) {
    const r = validateItem(item, subject, level, topics);
    if ('reason' in r) { rejected.push(r.reason); continue; }
    const key = norm(r.q);
    if (seen.has(key) || bankText.has(key)) { rejected.push('duplicate question'); continue; }
    seen.add(key);
    questions.push(r);
  }
  return { questions, rejected };
}

/** Concept-tagged AI questions: the topic must be the concept's own name; `level` holds the difficulty 1-3. */
export function parseConceptQuestions(text: string, c: Concept, diff: 1 | 2 | 3, n: number): { questions: Question[]; rejected: string[] } {
  const rejected: string[] = [];
  let data: unknown;
  try { data = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '')); } catch { return { questions: [], rejected: ['not JSON'] }; }
  const list = data && typeof data === 'object' ? (data as { questions?: unknown }).questions : undefined;
  if (!Array.isArray(list)) return { questions: [], rejected: ['no questions array'] };
  const seen = new Set<string>();
  const questions: Question[] = [];
  for (const item of list.slice(0, n)) {
    const r = validateItem(item, c.subject, diff, [c.name]);
    if ('reason' in r) { rejected.push(r.reason); continue; }
    const key = norm(r.q);
    if (seen.has(key)) { rejected.push('duplicate question'); continue; }
    seen.add(key);
    questions.push({ ...r, id: `ai-${c.id}-${hash(key)}`, concept: c.id });
  }
  return { questions, rejected };
}

export function draftSchema(): Record<string, unknown> {
  return { type: 'object', properties: { explain: { type: 'string' }, another: { type: 'string' }, watchOut: { type: 'string' } }, required: ['explain', 'another', 'watchOut'] };
}

/** Simple equations in prose ("12 x 7 = 84") are recomputed; a wrong one rejects the whole draft. */
const SUM = /(-?\d+(?:\.\d+)?)\s*([+\-x×*÷/])\s*(-?\d+(?:\.\d+)?)\s*=\s*(-?\d+(?:\.\d+)?)/g;
export function sumsAreRight(text: string): boolean {
  for (const m of text.matchAll(SUM)) {
    const a = Number(m[1]), b = Number(m[3]), r = Number(m[4]), op = m[2];
    const v = op === '+' ? a + b : op === '-' ? a - b : op === '/' || op === '÷' ? (b === 0 ? NaN : a / b) : a * b;
    if (!Number.isFinite(v) || Math.abs(v - r) > 1e-6 * Math.max(1, Math.abs(v))) return false;
  }
  return true;
}

/** Validate a lesson draft: three short plain-text fields, no markup or emoji, every sum right. */
export function parseDraft(text: string): Draft | null {
  let data: unknown;
  try { data = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, '')); } catch { return null; }
  if (!data || typeof data !== 'object') return null;
  const o = data as Record<string, unknown>;
  const get = (k: string, max: number): string | null => {
    const v = o[k];
    if (typeof v !== 'string') return null;
    const t = v.trim();
    return t.length >= 10 && t.length <= max && !/[<>`*#_{}[\]]/.test(t) && !EMOJI.test(t) ? t : null;
  };
  const explain = get('explain', 420), another = get('another', 420), watchOut = get('watchOut', 220);
  if (!explain || !another || !watchOut) return null;
  if (![explain, another, watchOut].every(sumsAreRight)) return null;
  return { explain, another, watchOut };
}
