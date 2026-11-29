import { today, yest } from './dom';
import type { Placement, Status } from './diagnose';
import type { Subject } from '../data/types';

export type Route =
  | 'welcome' | 'onb' | 'place' | 'res' | 'menu' | 'tracks' | 'course' | 'lesson'
  | 'tutor' | 'chatview' | 'report' | 'privacy' | 'parent' | 'cert' | 'schools' | 'guide' | 'game';

export interface Awards {
  best: number; perfect: number; explain: number; comeback: number; placed: number;
  /** Module keys: Mathematics uses its index (v4 compatible), other subjects use the module id. */
  passed: Array<number | string>; fails: Record<string, number>; dates: Record<string, string>;
  fresh: string[]; last: string; latest: { n: string; ic: string } | null;
}

export interface Profile { country: string; level: string; year: string; exam: string; date: string }

/** Everything the v4 prototype kept in `S`, typed. Persisted keys are listed in SAVE. */
export interface State {
  r: Route; ob: number; goal: '' | 'personal' | 'school' | 'exam'; subj: string[]; auto: number;
  f: Profile; xp: number; streak: number; aw: Awards;
  tab: 'w' | 'r'; rate: number; li: number; cfm: string; cv: string | null;
  /** Latest placement result per subject (gap-tracing placement). */
  pl: Record<string, Placement>;
  /** What the learner knows, per concept (= module) id: from placement, then from module checks. */
  mastery: Record<string, Status>;
  /** Lessons completed per module (concept) id; the last lesson of a module is its check. */
  lp: Record<string, number>;
  /** Study minutes per day (15, 30, 45 or 60): sets how many days a module takes. */
  mins: number;
  /** Millionaire game points banked, and game XP earned today (daily cap). */
  gp: number;
  gxp: { d: string; n: number };
  /** Local profile: a display name (optional) and the seed of the generated profile picture (0 = not chosen yet). Stays on this device. */
  prof: { name: string; av: number };
  /** Module (concept id) shown on the course and lesson screens (not persisted). `li` is its lesson number. */
  cm: string;
  /** Subject shown on the course, lesson and certificate screens (not persisted). */
  sj: Subject;
}

export const KEY = 'kova.progress.v1';
export const SAVE = ['xp', 'streak', 'goal', 'subj', 'f', 'pl', 'mastery', 'lp', 'mins', 'gp', 'gxp', 'prof'] as const;

export const S: State = {
  r: 'welcome', ob: 0, goal: '', subj: [], auto: 0,
  f: { country: 'Nigeria', level: 'Primary', year: 'Primary 5', exam: 'WAEC', date: '' },
  xp: 0, streak: 1,
  aw: { best: 1, perfect: 0, explain: 0, comeback: 0, placed: 0, passed: [], fails: {}, dates: {}, fresh: [], last: '', latest: null },
  tab: 'w', rate: 0, li: 1, cfm: '', cv: null, pl: {}, mastery: {}, lp: {}, mins: 30, gp: 0, gxp: { d: '', n: 0 }, prof: { name: '', av: 0 }, cm: '', sj: 'Mathematics',
};

export function save(): void {
  try {
    const o: Record<string, unknown> = { aw: S.aw };
    for (const k of SAVE) o[k] = S[k];
    localStorage.setItem(KEY, JSON.stringify(o));
  } catch { /* storage may be unavailable */ }
}

export function load(): void {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null') as Partial<State> | null;
    if (!d) return;
    for (const k of SAVE) if (d[k] !== undefined) (S as unknown as Record<string, unknown>)[k] = d[k];
    Object.assign(S.aw, d.aw ?? {});
    // Placement results from the old staircase engine have no `confidence`: drop them (the learner re-places).
    for (const k of Object.keys(S.pl)) if (typeof (S.pl[k] as Partial<Placement>).confidence !== 'number') delete S.pl[k];
    if (![15, 30, 45, 60].includes(S.mins)) S.mins = 30;
    S.aw.fresh = [];
    if (S.aw.last && S.aw.last < yest()) S.streak = 1;
  } catch { /* corrupt storage: start fresh */ }
}

export function bump(): void {
  const t = today();
  if (S.aw.last !== t) { S.streak = S.aw.last === yest() ? S.streak + 1 : 1; S.aw.last = t; }
  S.aw.best = Math.max(S.aw.best, S.streak);
}
