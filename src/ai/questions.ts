import { modulePool, pool } from '../data/bank';
import type { Level, Pool, Question, Subject } from '../data/types';
import { aiEnabled, generateQuestions } from './hybrid';

export interface QuestionRequest {
  subject: Subject;
  level: Level;
  /** How many questions to return. */
  n: number;
  pool?: Pool;
  /** Question ids already used; never returned. */
  exclude?: readonly string[];
  rng?: () => number;
}

/** Offline pick: exact level first, then the nearest levels. Pure, so it is unit-tested. */
export function pickFromBank(req: QuestionRequest): Question[] {
  const rng = req.rng ?? Math.random;
  const skip = new Set(req.exclude ?? []);
  const all = pool(req.subject, req.pool ?? 'placement').filter((q) => !skip.has(q.id));
  const shuffled = all
    .map((q) => ({ q, k: rng() }))
    .sort((a, b) => Math.abs(a.q.level - req.level) - Math.abs(b.q.level - req.level) || a.k - b.k)
    .map((x) => x.q);
  return shuffled.slice(0, req.n);
}

/* ---------- cache of validated AI questions (works offline later) ---------- */

export const CACHE_KEY = 'kova.qcache.v1';
export const CACHE_MAX = 100;
type Store = Pick<Storage, 'getItem' | 'setItem'>;
const store = (): Store | null => { try { return globalThis.localStorage ?? null; } catch { return null; } };

const looksValid = (q: unknown): q is Question => {
  const x = q as Question | null;
  return !!x && x.source === 'ai' && typeof x.id === 'string' && typeof x.q === 'string' && typeof x.answer === 'string'
    && Array.isArray(x.options) && x.options.length === 4 && x.options.includes(x.answer) && typeof x.level === 'number' && typeof x.subject === 'string';
};

export function loadCache(st: Store | null = store()): Question[] {
  try {
    const d = JSON.parse(st?.getItem(CACHE_KEY) ?? '[]') as unknown;
    return Array.isArray(d) ? d.filter(looksValid) : [];
  } catch { return []; }
}

export function addToCache(qs: readonly Question[], st: Store | null = store()): void {
  if (!qs.length) return;
  const have = loadCache(st);
  const ids = new Set(qs.map((q) => q.id));
  const next = [...have.filter((q) => !ids.has(q.id)), ...qs].slice(-CACHE_MAX);
  try { st?.setItem(CACHE_KEY, JSON.stringify(next)); } catch { /* storage full or blocked */ }
}

/** After a failed AI call, skip AI for a short while so questions do not wait on a dead network. */
let downUntil = 0;
export const resetBreaker = (): void => { downUntil = 0; };

/**
 * The single entry point screens use to get questions: cached AI questions, then freshly generated
 * (validated) AI questions, then the offline bank. Nothing here ever throws; with no keys or no
 * network it is just the bank.
 */
export async function getQuestions(req: QuestionRequest): Promise<Question[]> {
  const rng = req.rng ?? Math.random;
  const skip = new Set(req.exclude ?? []);
  const out: Question[] = [];
  const take = (list: readonly Question[]): void => {
    for (const q of [...list].sort(() => rng() - 0.5)) if (out.length < req.n && !skip.has(q.id) && !out.some((o) => o.id === q.id)) out.push(q);
  };
  if ((req.pool ?? 'placement') !== 'module') {
    const fit = (q: Question): boolean => q.subject === req.subject && q.level === req.level;
    take(loadCache().filter(fit));
    if (out.length < req.n && aiEnabled() && Date.now() >= downUntil) {
      const g = await generateQuestions(req.subject, req.level, Math.min(5, Math.max(req.n, 3)));
      if (g.error) downUntil = Date.now() + (g.error === 'rate-limit' ? 60_000 : 30_000);
      else if (g.questions.length) { addToCache(g.questions); take(g.questions); }
    }
  }
  if (out.length < req.n) out.push(...pickFromBank({ ...req, n: req.n - out.length, exclude: [...skip, ...out.map((q) => q.id)] }));
  return out;
}

/**
 * Module quiz: 5 distinct questions aiming at levels 1-5 (shown easiest first). For each target level
 * it takes the nearest-level question not used yet this session, so a retry shows different
 * questions as long as the module has 5 unused ones (modules have 10, not always 2 per level).
 */
export function quizQuestions(moduleId: string, exclude: readonly string[] = [], rng: () => number = Math.random): Question[] {
  const all = modulePool(moduleId);
  const skip = new Set(exclude);
  const chosen: Question[] = [];
  for (const target of [1, 2, 3, 4, 5]) {
    const left = all.filter((q) => !chosen.includes(q));
    const fresh = left.filter((q) => !skip.has(q.id));
    const from = fresh.length ? fresh : left;
    const best = Math.min(...from.map((q) => Math.abs(q.level - target)));
    const near = from.filter((q) => Math.abs(q.level - target) === best);
    const q = near[Math.floor(rng() * near.length)];
    if (q) chosen.push(q);
  }
  return chosen.sort((a, b) => a.level - b.level);
}
