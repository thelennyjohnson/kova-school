import type { Subject } from './types';

export interface Module {
  /** Stable id; `order` is its 0-based position in the subject's track. */
  id: string;
  subject: Subject;
  order: number;
  title: string;
  minutes: number;
}

export interface SubjectInfo {
  subject: Subject;
  /** Adaptive placement: hard maximum number of questions. */
  maxQ: number;
  /** Adaptive placement: earliest point an early stop is allowed. */
  minQ: number;
  /** Has learning modules (General Knowledge is placement/game only). */
  hasTrack: boolean;
}

export const SUBJECTS: readonly SubjectInfo[] = [
  { subject: 'Mathematics', maxQ: 10, minQ: 6, hasTrack: true },
  { subject: 'Physics', maxQ: 10, minQ: 6, hasTrack: true },
  { subject: 'English', maxQ: 15, minQ: 10, hasTrack: true },
  { subject: 'General Knowledge', maxQ: 10, minQ: 6, hasTrack: false },
];

const mk = (subject: Subject, prefix: string, rows: [string, number][]): Module[] =>
  rows.map(([title, minutes], i) => ({ id: `${prefix}-${i + 1}`, subject, order: i, title, minutes }));

/** Mathematics keeps the six v4 modules (titles and minutes verbatim). */
export const MODULES: readonly Module[] = [
  ...mk('Mathematics', 'mth', [['Number sense', 25], ['Fractions', 30], ['Decimals', 25], ['Percentages', 30], ['Ratios', 30], ['Algebra foundations', 35]]),
  ...mk('Physics', 'phy', [['Measurement and units', 25], ['Speed and motion', 30], ['Forces', 30], ['Work, energy and power', 30], ['Heat and temperature', 25], ['Electricity basics', 35]]),
  ...mk('English', 'eng', [['Parts of speech', 25], ['Tenses', 30], ['Punctuation', 25], ['Vocabulary', 25], ['Reading comprehension', 35], ['Sentence structure', 30]]),
];

export const modulesOf = (s: Subject): Module[] => MODULES.filter((m) => m.subject === s);
export const subjectInfo = (s: Subject): SubjectInfo => SUBJECTS.find((x) => x.subject === s) as SubjectInfo;

export interface TrackInfo {
  title: string;
  blurb: string;
  /** Icon id from the sprite, used on the tracks cover. */
  icon: string;
}

/** Mathematics title/blurb are the v4 copy verbatim. */
export const TRACKS: Record<'Mathematics' | 'Physics' | 'English', TrackInfo> = {
  Mathematics: { title: 'Mathematics Foundations', icon: 'track-math', blurb: 'Build from place value to algebra, geometry and calculus. KOVA finds where you are, then gives you one module at a time: up to 10 short lessons, about a week at 30 minutes a day, ending with a 5-question check. Pass with 4/5 to move on.' },
  Physics: { title: 'Physics Basics', icon: 'track-physics', blurb: 'Understand the physics around you, from units and motion to forces, energy and electricity. KOVA also puts in the maths you need first. One module at a time: up to 10 short lessons, ending with a 5-question check. Pass with 4/5 to move on.' },
  English: { title: 'English Essentials', icon: 'track-english', blurb: 'Strengthen your English from nouns and verbs to comprehension, summary and essays. One module at a time: up to 10 short lessons, ending with a 5-question check. Pass with 4/5 to move on.' },
};

export const TRACK_SUBJECTS = ['Mathematics', 'Physics', 'English'] as const;
export type TrackSubject = (typeof TRACK_SUBJECTS)[number];
export const trackOf = (s: Subject): TrackInfo | null => (s in TRACKS ? TRACKS[s as TrackSubject] : null);
