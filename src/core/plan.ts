import { ancestors, concept, conceptsOf, crossPrereq, descendants, ownPrereq, topoOrder, type Concept, type Tier, type TrackSubject } from '../data/concepts';
import type { Status } from './diagnose';

/**
 * Study plan: the modules a learner still needs, in prerequisite order, built from what the
 * diagnosis found. A module = one concept = at most 10 lessons = about a week. The learner is only
 * ever shown the current module and the next two (`planWindow`), never the whole track at once.
 */
export type Mastery = Record<string, Status | undefined>;
export type Reason = 'gap' | 'shaky' | 'prereq' | 'cross' | 'next';

export interface PlanItem { id: string; reason: Reason; subject: TrackSubject }

export const LESSON_MINUTES = 20;
export const MINUTE_CHOICES = [15, 30, 45, 60] as const;

const okS = (s: Status | undefined): boolean => s === 'mastered' || s === 'inferred';
const weak = (s: Status | undefined): boolean => s === 'gap' || s === 'shaky';

/**
 * Plan for one subject. With a `goal` concept the plan is only what is needed to reach it.
 * Physics (or any subject) modules whose Mathematics prerequisites are known gaps get those
 * Mathematics modules first ("cross" items).
 */
export function buildPlan(subject: TrackSubject, mastery: Mastery, goal?: string): PlanItem[] {
  const own = conceptsOf(subject);
  let todo = own.filter((c) => !okS(mastery[c.id])).map((c) => c.id);
  if (goal) {
    const need = new Set([goal, ...ancestors(goal)]);
    todo = todo.filter((id) => need.has(id));
  }
  const crossIds = new Set<string>();
  const addCross = (id: string): void => {
    if (crossIds.has(id) || okS(mastery[id])) return;
    crossIds.add(id);
    for (const p of concept(id)?.prereq ?? []) if (concept(p)?.subject === concept(id)?.subject) { if (weak(mastery[p])) addCross(p); }
  };
  for (const id of todo) for (const p of crossPrereq(concept(id) as Concept)) if (weak(mastery[p]) || mastery[p] === 'blocked') addCross(p);
  const ids = [...todo, ...crossIds];
  const gapAncestors = new Set(own.filter((c) => mastery[c.id] === 'gap').flatMap((c) => ancestors(c.id)));
  const reason = (id: string): Reason => {
    if (crossIds.has(id)) return 'cross';
    const s = mastery[id];
    if (s === 'gap') return 'gap';
    if (s === 'shaky') return 'shaky';
    if (gapAncestors.has(id)) return 'prereq';
    return 'next';
  };
  // What the evidence says matters comes first (gaps, shaky ideas, what they need, other subjects' needs),
  // in prerequisite order. Everything else follows, also in prerequisite order. The first group is closed
  // under prerequisites, so the combined order still never puts a topic before something it needs.
  const item = (id: string): PlanItem => ({ id, reason: reason(id), subject: concept(id)?.subject as TrackSubject });
  const focus = ids.filter((id) => reason(id) !== 'next');
  const rest = ids.filter((id) => reason(id) === 'next');
  return [...topoOrder(focus), ...topoOrder(rest)].map(item);
}

export interface PlanWindow { now: PlanItem | null; next: PlanItem[]; more: number }

/** What the learner may see: this week's module, the next two, and how many come after that. */
export function planWindow(plan: readonly PlanItem[]): PlanWindow {
  return { now: plan[0] ?? null, next: plan.slice(1, 3), more: Math.max(0, plan.length - 3) };
}

/** Days a module takes at `minutes` of study a day (a lesson is about 20 minutes). Always at least 1. */
export function moduleDays(lessons: number, minutes: number): number {
  const perDay = Math.max(0.5, minutes / LESSON_MINUTES);
  return Math.max(1, Math.ceil(lessons / perDay));
}

export function daysText(days: number): string {
  if (days <= 1) return 'about a day';
  if (days >= 13) return `about ${Math.round(days / 7)} weeks`;
  if (days >= 7) return days === 7 ? 'about a week' : `about ${days} days`;
  return `about ${days} days`;
}

/** How many lessons to aim for today at `minutes` a day. */
export const lessonsToday = (minutes: number): number => Math.max(1, Math.round(minutes / LESSON_MINUTES));

export interface ChainLink { id: string; name: string; ok: boolean; subject: string }

/** The prerequisites of a concept with whether the learner has them: "needs A (yes), B (no)". */
export function chainFor(id: string, mastery: Mastery): ChainLink[] {
  const c = concept(id);
  if (!c) return [];
  return c.prereq.map((p) => ({ id: p, name: concept(p)?.name ?? p, ok: okS(mastery[p]), subject: concept(p)?.subject ?? '' }));
}

/** The deepest tier-ordered path "why": gap -> what it unlocks. */
export const unlocks = (id: string): string[] => descendants(id).slice(0, 4);

export const levelOf = (id: string): Tier => (concept(id)?.tier ?? 1) as Tier;
export { ownPrereq };
