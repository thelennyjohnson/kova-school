import { concept, type Concept } from '../data/concepts';
import { localQuestion } from '../data/conceptBank';
import type { Diff } from '../data/generators';
import { QUIZ, type Draft } from '../data/lessons';
import type { Question } from '../data/types';
import { addToCache, loadCache } from './questions';
import { aiEnabled, generateConceptQuestions, generateLessonDraft } from './hybrid';
import type { Ctx } from './prompts';

/**
 * Questions for the concept map. Offline-first and instant: a validated AI question from the cache
 * if there is one, otherwise a question from the local bank (code-generated or hand-written).
 * With AI available, `topUp` asks for more in the background, using what the placement has learned
 * about the learner so far, so later questions and practice are richer. It never blocks the screen.
 */
export function pickConceptQuestion(conceptId: string, diff: Diff, exclude: readonly string[] = [], rng: () => number = Math.random): Question | null {
  const skip = new Set(exclude);
  const cached = loadCache().filter((q) => q.concept === conceptId && q.level === diff && !skip.has(q.id));
  // Prefer a cached AI question about half the time so the local bank stays in the mix.
  if (cached.length && rng() < 0.5) return cached[Math.floor(rng() * cached.length)] as Question;
  return localQuestion(conceptId, diff, rng, exclude);
}

/** n questions for a quiz (practice, review or check), easiest first, distinct. */
export function quizSet(conceptId: string, kind: keyof typeof QUIZ, exclude: readonly string[] = [], rng: () => number = Math.random): Question[] {
  const out: Question[] = [];
  const used = [...exclude];
  for (const diff of QUIZ[kind].diffs) {
    const q = pickConceptQuestion(conceptId, diff, used, rng);
    if (q && !out.some((o) => o.id === q.id)) { out.push(q); used.push(q.id); }
  }
  return out;
}

let downUntil = 0;
const inflight = new Set<string>();

/** Ask the model for 3 more questions for this concept and difficulty; validated ones go to the cache. */
export async function topUp(c: Concept, diff: Diff, ctx: Ctx): Promise<number> {
  if (!aiEnabled() || Date.now() < downUntil) return 0;
  const key = `${c.id}:${diff}`;
  if (inflight.has(key) || loadCache().filter((q) => q.concept === c.id && q.level === diff).length >= 6) return 0;
  inflight.add(key);
  try {
    const g = await generateConceptQuestions(c, diff, 3, ctx);
    if (g.error) { downUntil = Date.now() + (g.error === 'rate-limit' ? 60_000 : 30_000); return 0; }
    addToCache(g.questions);
    return g.questions.length;
  } finally { inflight.delete(key); }
}

/* ---------- lesson drafts: AI wording, checked by code, cached ---------- */

export const DRAFT_KEY = 'kova.lessons.v1';
type Store = Pick<Storage, 'getItem' | 'setItem'>;
const store = (): Store | null => { try { return globalThis.localStorage ?? null; } catch { return null; } };

export function loadDrafts(st: Store | null = store()): Record<string, Draft> {
  try {
    const d = JSON.parse(st?.getItem(DRAFT_KEY) ?? '{}') as Record<string, Draft>;
    return d && typeof d === 'object' ? d : {};
  } catch { return {}; }
}
export const draftFor = (id: string): Draft | null => loadDrafts()[id] ?? null;

export async function ensureDraft(id: string, ctx: Ctx): Promise<Draft | null> {
  const have = draftFor(id);
  const c = concept(id);
  if (have || !c || !aiEnabled() || Date.now() < downUntil) return have;
  const r = await generateLessonDraft(c, ctx);
  if (r.error) { downUntil = Date.now() + 30_000; return null; }
  if (!r.draft) return null;
  try { store()?.setItem(DRAFT_KEY, JSON.stringify({ ...loadDrafts(), [id]: r.draft })); } catch { /* storage full */ }
  return r.draft;
}

/** For tests and sign-out: forget the failure breaker. */
export const resetConceptBreaker = (): void => { downUntil = 0; };
