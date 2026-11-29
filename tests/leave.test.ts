import { describe, expect, it } from 'vitest';
import { homeRoute, isReturning, PLACEMENT_LEAVE, QUIZ_LEAVE } from '../src/core/leave';

describe('leave helpers', () => {
  it('sends new learners to welcome and placed learners to the menu', () => {
    expect(homeRoute(false)).toBe('welcome');
    expect(homeRoute(true)).toBe('menu');
  });
  it('warns in plain words with a safe default', () => {
    for (const c of [QUIZ_LEAVE, PLACEMENT_LEAVE]) {
      expect(c.body).toMatch(/lost/);
      expect(c.body).toMatch(/retake/);
      expect(c.stay).toBe('Keep going');
    }
  });
  it('a learner with a goal or a placement is returning and goes to the dashboard', () => {
    expect(isReturning({ goal: '', aw: { placed: 0 } })).toBe(false);
    expect(isReturning({ goal: 'exam', aw: { placed: 0 } })).toBe(true);
    expect(isReturning({ goal: '', aw: { placed: 1 } })).toBe(true);
    expect(homeRoute(isReturning({ goal: 'exam', aw: { placed: 0 } }))).toBe('menu');
  });
});
