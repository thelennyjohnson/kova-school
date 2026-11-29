import { MODULES, modulesOf } from './curriculum';
import { build, type Row } from './build';
import { generateMaths } from './gen-maths';
import { ENGLISH_GAME, ENGLISH_MODULES, ENGLISH_PLACEMENT } from './bank-english';
import { GK_GAME, GK_PLACEMENT } from './bank-gk';
import { PHYSICS_GAME, PHYSICS_MODULES, PHYSICS_PLACEMENT } from './bank-physics';
import type { Level, Pool, Question, Subject } from './types';

/**
 * Offline question bank. Everything here is plain data built at import time (a few hundred rows,
 * no network). Mathematics is generated from fixed rules with a fixed seed; the rest is authored.
 * Maths/answer correctness is decided by this data, never by a model.
 */
const maths = generateMaths(modulesOf('Mathematics').map((m) => m.title));

function moduleQuestions(subject: Subject, rows: Row[][]): Question[] {
  return modulesOf(subject).flatMap((m) => build(subject, 'module', `${m.id}-q`, rows[m.order] as Row[], m.id));
}

export const BANK: readonly Question[] = [
  ...build('Mathematics', 'placement', 'mth-pl-', maths.placement),
  ...build('Mathematics', 'game', 'mth-gm-', maths.game),
  ...moduleQuestions('Mathematics', maths.modules),
  ...build('Physics', 'placement', 'phy-pl-', PHYSICS_PLACEMENT),
  ...build('Physics', 'game', 'phy-gm-', PHYSICS_GAME),
  ...moduleQuestions('Physics', PHYSICS_MODULES),
  ...build('English', 'placement', 'eng-pl-', ENGLISH_PLACEMENT),
  ...build('English', 'game', 'eng-gm-', ENGLISH_GAME),
  ...moduleQuestions('English', ENGLISH_MODULES),
  ...build('General Knowledge', 'placement', 'gk-pl-', GK_PLACEMENT),
  ...build('General Knowledge', 'game', 'gk-gm-', GK_GAME),
];

const BY_ID = new Map(BANK.map((q) => [q.id, q] as const));
export const byId = (id: string): Question | undefined => BY_ID.get(id);

/** All bank questions for a subject and pool, optionally for one level. */
export function pool(subject: Subject, p: Pool, level?: Level): Question[] {
  return BANK.filter((q) => q.subject === subject && q.pool === p && (level === undefined || q.level === level));
}

/** The module-quiz pool for one module id (see `MODULES`). */
export function modulePool(moduleId: string): Question[] {
  return BANK.filter((q) => q.module === moduleId);
}

export { MODULES };
