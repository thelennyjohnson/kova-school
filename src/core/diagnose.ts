import { ancestors, concept, conceptsOf, descendants, ownPrereq, type Concept, type Tier, type TrackSubject } from '../data/concepts';
import type { Diff } from '../data/generators';

/**
 * Adaptive placement by GAP TRACING over the prerequisite graph (a knowledge-space style diagnosis).
 *  - Each question probes ONE concept at a difficulty 1-3.
 *  - Correct: the concept counts as mastered and every unknown prerequisite is INFERRED mastered
 *    (you cannot do calculus without algebra). Two correct in a row raise the difficulty.
 *  - Wrong: one easier confirming question on the same concept (guard against slips and guesses);
 *    wrong again = a GAP. "I don't know yet" = a gap straight away (no guessing noise).
 *    Everything that depends on a gap is BLOCKED (not asked) and the search descends to its
 *    prerequisites to find the ROOT gap.
 *  - The next concept is the one that splits the unknown part of the graph best (binary search on a DAG).
 * Pure functions: no DOM, no storage, no model. Correctness comes from the question's fixed answer.
 */
export type Status = 'unknown' | 'mastered' | 'inferred' | 'shaky' | 'gap' | 'blocked';
export type Accuracy = 'rough' | 'good' | 'high';

export const MAX_Q = 25;
/** Questions before the learner may skip. */
export const MIN_Q = 5;
/** Stop early once this much of the map is resolved (simulated learners: 96-98% of concepts classified correctly at this point). Also where accuracy becomes "high". */
export const DONE_CONFIDENCE = 0.8;

export interface Ev { concept: string; diff: Diff; correct: boolean; idk: boolean }
export interface Probe { concept: string; diff: Diff; confirm: boolean }

export interface Diag {
  subject: TrackSubject;
  ids: string[];
  status: Record<string, Status>;
  log: Ev[];
  /** Concept waiting for its confirming question after one wrong answer. */
  pending: { concept: string; diff: Diff } | null;
  streak: number;
  /** Times a correct answer contradicted an earlier gap (lowers confidence). */
  conflicts: number;
}

const ok = (s: Status | undefined): boolean => s === 'mastered' || s === 'inferred';

export function newDiag(subject: TrackSubject): Diag {
  const ids = conceptsOf(subject).map((c) => c.id);
  return { subject, ids, status: Object.fromEntries(ids.map((id) => [id, 'unknown'])) as Record<string, Status>, log: [], pending: null, streak: 0, conflicts: 0 };
}

export const asked = (d: Diag): number => d.log.length;

/** Weighted share of the map that is resolved: probed = 1, inferred = 0.95, blocked = 0.9, unknown = 0; minus conflicts. */
export function confidence(d: Diag): number {
  let sum = 0;
  for (const id of d.ids) {
    const s = d.status[id];
    sum += s === 'unknown' ? 0 : s === 'inferred' ? 0.95 : s === 'blocked' ? 0.9 : 1;
  }
  return Math.max(0, Math.min(1, sum / d.ids.length - d.conflicts * 0.03));
}

export const accuracyOf = (c: number): Accuracy => (c < 0.5 ? 'rough' : c < DONE_CONFIDENCE ? 'good' : 'high');
export const accuracy = (d: Diag): Accuracy => accuracyOf(confidence(d));
export const canSkip = (d: Diag): boolean => asked(d) >= MIN_Q;
export const unknownCount = (d: Diag): number => d.ids.filter((id) => d.status[id] === 'unknown').length;

/** Gaps whose own prerequisites are still unchecked: the root of the problem is not found yet. */
export const openGaps = (d: Diag): string[] =>
  d.ids.filter((id) => d.status[id] === 'gap' && ownPrereq(concept(id) as Concept).some((p) => d.status[p] === 'unknown'));

export function isDone(d: Diag): boolean {
  if (asked(d) >= MAX_Q) return true;
  if (d.pending) return false;
  if (unknownCount(d) === 0) return true;
  return asked(d) >= MIN_Q && confidence(d) >= DONE_CONFIDENCE && openGaps(d).length === 0;
}

/** The next question to ask, or null when the diagnosis is finished. */
export function nextProbe(d: Diag, rng: () => number = Math.random): Probe | null {
  if (isDone(d)) return null;
  if (d.pending) return { concept: d.pending.concept, diff: Math.max(1, d.pending.diff - 1) as Diff, confirm: true };
  const unk = d.ids.filter((id) => d.status[id] === 'unknown');
  if (!unk.length) return null;
  let best: string[] = [], bestScore = -1;
  for (const id of unk) {
    const up = ancestors(id).filter((a) => d.status[a] === 'unknown').length;
    const down = descendants(id).filter((a) => d.status[a] === 'unknown').length;
    // How many unknowns this answer resolves either way; prefer the middle tiers on ties.
    const score = Math.min(up + 1, down + 1) + (concept(id)?.tier === 2 || concept(id)?.tier === 3 ? 0.25 : 0);
    if (score > bestScore + 1e-9) { bestScore = score; best = [id]; } else if (Math.abs(score - bestScore) < 1e-9) best.push(id);
  }
  const pick = best[Math.floor(rng() * best.length)] as string;
  return { concept: pick, diff: d.streak >= 2 ? 3 : 2, confirm: false };
}

/** Record an answer. `idk` = the learner chose "I don't know yet" (counts as wrong, no confirmation needed). */
export function record(d: Diag, p: Probe, correct: boolean, idk = false): void {
  d.log.push({ concept: p.concept, diff: p.diff, correct, idk });
  const st = d.status;
  if (correct) {
    d.streak++;
    d.pending = null;
    st[p.concept] = p.confirm && p.diff <= 1 ? 'shaky' : 'mastered';
    if (st[p.concept] === 'mastered') {
      for (const a of ancestors(p.concept)) {
        if (!d.ids.includes(a)) continue;
        if (st[a] === 'unknown' || st[a] === 'blocked') st[a] = 'inferred';
        else if (st[a] === 'gap' || st[a] === 'shaky') { st[a] = 'shaky'; d.conflicts++; }
      }
    }
    // A concept that used to block others no longer does once it is not a gap.
    for (const dsc of descendants(p.concept)) if (st[dsc] === 'blocked' && !blockedByGap(d, dsc)) st[dsc] = 'unknown';
    return;
  }
  d.streak = 0;
  if (idk || p.confirm) {
    d.pending = null;
    st[p.concept] = 'gap';
    for (const dsc of descendants(p.concept)) if (st[dsc] === 'unknown') st[dsc] = 'blocked';
  } else {
    d.pending = { concept: p.concept, diff: p.diff };
  }
}

const blockedByGap = (d: Diag, id: string): boolean => ancestors(id).some((a) => d.status[a] === 'gap');

/** Concepts that are gaps or shaky and whose own direct prerequisites are not weak: where the chain breaks. */
export function rootGaps(status: Record<string, Status | undefined>, subject: TrackSubject): string[] {
  const weak = (s: Status | undefined): boolean => s === 'gap' || s === 'shaky';
  return conceptsOf(subject)
    .filter((c) => weak(status[c.id]) && !ownPrereq(c).some((p) => weak(status[p])))
    .map((c) => c.id);
}

export interface Placement {
  subject: TrackSubject;
  asked: number;
  confidence: number;
  accuracy: Accuracy;
  skipped: boolean;
  /** Tier (1-4) the learner is working at: the lowest tier with a gap, else the highest tier mastered. */
  level: Tier;
  /** Mastered or inferred concepts, hardest first. */
  strengths: string[];
  /** Where the chain breaks (see rootGaps). */
  rootGaps: string[];
  /** Everything marked gap or shaky. */
  gaps: string[];
  status: Record<string, Status>;
}

export function summarize(d: Diag, skipped: boolean): Placement {
  const cs: Concept[] = d.ids.map((id) => concept(id) as Concept);
  const strengths = cs.filter((c) => ok(d.status[c.id])).sort((a, b) => b.tier - a.tier).map((c) => c.id);
  const gaps = cs.filter((c) => d.status[c.id] === 'gap' || d.status[c.id] === 'shaky').map((c) => c.id);
  const weak = cs.filter((c) => d.status[c.id] === 'gap' || d.status[c.id] === 'shaky');
  const level: Tier = weak.length ? (Math.min(...weak.map((c) => c.tier)) as Tier) : strengths.length ? (concept(strengths[0] as string)?.tier ?? 1) : 1;
  const c = confidence(d);
  return {
    subject: d.subject, asked: asked(d), confidence: c, accuracy: accuracyOf(c), skipped,
    level, strengths, rootGaps: rootGaps(d.status, d.subject), gaps, status: { ...d.status },
  };
}
