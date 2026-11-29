import { describe, expect, it } from 'vitest';
import { homeRoute, PLACEMENT_LEAVE, QUIZ_LEAVE } from '../src/core/leave';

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
});
