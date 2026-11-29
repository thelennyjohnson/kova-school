import { describe, expect, it } from 'vitest';
import { BANK, byId, modulePool, pool } from '../src/data/bank';
import { MODULES, SUBJECTS, modulesOf } from '../src/data/curriculum';
import type { Level, Pool, Subject } from '../src/data/types';

const LEVELS: Level[] = [1, 2, 3, 4, 5];
const subjects = SUBJECTS.map((s) => s.subject);

describe('question bank integrity', () => {
  it('has no duplicate ids', () => {
    expect(new Set(BANK.map((q) => q.id)).size).toBe(BANK.length);
    expect(byId(BANK[0]!.id)).toBe(BANK[0]);
  });

  it('every question has its answer inside four distinct options', () => {
    for (const q of BANK) {
      expect(q.options, q.id).toHaveLength(4);
      expect(new Set(q.options).size, `${q.id} options not distinct`).toBe(4);
      expect(q.options, `${q.id} answer missing`).toContain(q.answer);
      expect(q.options!.every((o) => o.trim().length > 0), q.id).toBe(true);
    }
  });

  it('has required fields, valid levels and source "bank"', () => {
    for (const q of BANK) {
      expect(q.source).toBe('bank');
      expect(LEVELS).toContain(q.level);
      expect(q.q.trim().length, q.id).toBeGreaterThan(5);
      expect(q.why.trim().length, q.id).toBeGreaterThan(5);
      expect(['placement', 'module', 'game']).toContain(q.pool);
    }
  });

  it('contains no emoji', () => {
    const emoji = /\p{Extended_Pictographic}/u;
    for (const q of BANK) expect(emoji.test([q.q, q.answer, q.why, ...q.options!].join(' ')), q.id).toBe(false);
  });

  it('has no repeated question text inside one pool (or inside one module quiz)', () => {
    const seen = new Map<string, string>();
    for (const q of BANK) {
      const key = `${q.subject}|${q.pool}|${q.module ?? ''}|${q.q}`;
      expect(seen.has(key), `${q.id} repeats ${seen.get(key)}`).toBe(false);
      seen.set(key, q.id);
    }
  });

  it('topics of tracked subjects are module titles', () => {
    for (const q of BANK) {
      if (q.pool === 'game' || q.subject === 'General Knowledge') continue;
      const titles = modulesOf(q.subject).map((m) => m.title);
      expect(titles, q.id).toContain(q.topic);
    }
  });
});

describe('bank size targets', () => {
  it('placement pool: >= 8 per level (Maths, Physics, General Knowledge) and >= 10 per level (English)', () => {
    for (const s of subjects) {
      const min = s === 'English' ? 10 : 8;
      for (const L of LEVELS) expect(pool(s, 'placement', L).length, `${s} level ${L}`).toBeGreaterThanOrEqual(min);
    }
  });

  it('placement pools are large enough for the maximum number of questions', () => {
    for (const info of SUBJECTS) expect(pool(info.subject, 'placement').length).toBeGreaterThanOrEqual(info.maxQ * 3);
  });

  it('module quizzes: >= 10 questions per module', () => {
    expect(MODULES).toHaveLength(18);
    for (const m of MODULES) expect(modulePool(m.id).length, m.id).toBeGreaterThanOrEqual(10);
  });

  it('module quizzes reach a mix of levels', () => {
    for (const m of MODULES) expect(new Set(modulePool(m.id).map((q) => q.level)).size, m.id).toBeGreaterThanOrEqual(3);
  });

  it('Millionaire pool: >= 6 per level per subject', () => {
    for (const s of subjects) for (const L of LEVELS) expect(pool(s, 'game', L).length, `${s} level ${L}`).toBeGreaterThanOrEqual(6);
  });

  it('tracked subjects have the expected modules; General Knowledge has none', () => {
    for (const s of ['Mathematics', 'Physics', 'English'] as Subject[]) expect(modulesOf(s)).toHaveLength(6);
    expect(modulesOf('General Knowledge')).toHaveLength(0);
    expect(modulesOf('Mathematics').map((m) => m.title)).toEqual(['Number sense', 'Fractions', 'Decimals', 'Percentages', 'Ratios', 'Algebra foundations']);
    expect(modulesOf('Mathematics').map((m) => m.minutes)).toEqual([25, 30, 25, 30, 30, 35]);
  });

  it('is deterministic: building twice gives the same ids and text', async () => {
    const again = (await import('../src/data/gen-maths')).generateMaths(modulesOf('Mathematics').map((m) => m.title));
    expect(again.placement.map((r) => r[2])).toEqual(pool('Mathematics', 'placement').map((q) => q.q));
  });
});

describe('placement pool types', () => {
  it('uses every pool value', () => {
    const pools = new Set<Pool>(BANK.map((q) => q.pool!));
    expect([...pools].sort()).toEqual(['game', 'module', 'placement']);
  });
});
