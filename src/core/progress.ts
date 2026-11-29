import { concept, conceptsOf, TRACK_IDS, type TrackSubject } from '../data/concepts';
import { lessonCount } from '../data/lessons';
import type { Placement } from './diagnose';
import { buildPlan, planWindow, type PlanItem, type PlanWindow } from './plan';
import { S } from './state';

/** The study plan for a subject, from what the learner is known to understand. */
export const planOf = (s: TrackSubject): PlanItem[] => buildPlan(s, S.mastery);
export const windowOf = (s: TrackSubject): PlanWindow => planWindow(planOf(s));

/** Tracks the learner follows: placed subjects first, else chosen ones, else Mathematics. */
export function mySubjects(): TrackSubject[] {
  const placed = TRACK_IDS.filter((s) => S.pl[s]);
  if (placed.length) return placed;
  const chosen = TRACK_IDS.filter((s) => S.subj.includes(s));
  return chosen.length ? chosen : ['Mathematics'];
}

/** Modules left in a track (those not yet understood). */
export const remaining = (s: TrackSubject): number => planOf(s).length;
export const trackDone = (s: TrackSubject): boolean => remaining(s) === 0;

/** The track to resume: the first of the learner's tracks that still has modules left. */
export const resumeSubject = (): TrackSubject => mySubjects().find((s) => !trackDone(s)) ?? (mySubjects()[0] as TrackSubject);

export const lessonsDone = (id: string): number => Math.min(S.lp[id] ?? 0, lessonCount(id));
/** The lesson to do next in a module (1-based), or the last one when it is finished. */
export const nextLesson = (id: string): number => Math.min(lessonsDone(id) + 1, lessonCount(id));

export function completeLesson(id: string, n: number): void {
  S.lp[id] = Math.max(S.lp[id] ?? 0, Math.min(n, lessonCount(id)));
}

/** The module check was passed: the concept is understood, which unlocks what depends on it. */
export function passModule(id: string): boolean {
  const first = S.mastery[id] !== 'mastered' || !S.aw.passed.includes(id);
  S.mastery[id] = 'mastered';
  S.lp[id] = lessonCount(id);
  if (!S.aw.passed.includes(id)) S.aw.passed.push(id);
  return first;
}

/** Keep placement results: learning progress is never undone by a later, rougher placement. */
export function applyPlacement(p: Placement): void {
  S.pl[p.subject] = p;
  for (const c of conceptsOf(p.subject)) {
    const old = S.mastery[c.id], now = p.status[c.id];
    if (old === 'mastered' && S.aw.passed.includes(c.id)) continue;
    if (now) S.mastery[c.id] = now;
  }
}

export const subjectOf = (id: string): TrackSubject => (concept(id)?.subject ?? 'Mathematics');
