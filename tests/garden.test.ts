import { describe, expect, it } from 'vitest';
import {
  activeUntil,
  addActiveInterval,
  DAILY_CAP_MS,
  HALF_TREE_MS,
  halfTreeUnits,
  longestPlantingStreak,
  parseGarden,
  plantingStreak,
  plantingStreakText,
} from '../src/core/garden';

describe('planting garden activity', () => {
  it('counts completed 30-minute steps as half trees and caps at 12 full trees', () => {
    expect(halfTreeUnits(HALF_TREE_MS - 1)).toBe(0);
    expect(halfTreeUnits(HALF_TREE_MS)).toBe(1);
    expect(halfTreeUnits(HALF_TREE_MS * 2)).toBe(2);
    expect(halfTreeUnits(DAILY_CAP_MS * 2)).toBe(24);
  });

  it('stops counting after 30 minutes without input or while hidden', () => {
    const lastInput = 1_000;
    expect(activeUntil(lastInput + HALF_TREE_MS + 5_000, lastInput, true)).toBe(lastInput + HALF_TREE_MS);
    expect(activeUntil(lastInput + 5_000, lastInput, false)).toBe(lastInput);
  });

  it('splits active time at local midnight and caps each date independently', () => {
    const start = new Date(2026, 10, 30, 23, 45).getTime();
    const end = new Date(2026, 11, 1, 0, 15).getTime();
    const days: Record<string, number> = {};
    addActiveInterval(days, start, end);
    expect(days['2026-11-30']).toBe(15 * 60_000);
    expect(days['2026-12-01']).toBe(15 * 60_000);
    days['2026-11-30'] = DAILY_CAP_MS - 5_000;
    addActiveInterval(days, start, start + 10_000);
    expect(days['2026-11-30']).toBe(DAILY_CAP_MS);
  });

  it('requires a half tree to qualify for a planting-streak day', () => {
    const days = { '2026-11-28': HALF_TREE_MS, '2026-11-29': HALF_TREE_MS, '2026-11-30': HALF_TREE_MS - 1 };
    expect(plantingStreak(days, '2026-11-30')).toBe(2);
    expect(longestPlantingStreak(days)).toBe(2);
  });

  it('labels sub-30-minute activity as a growing bush, not a planting streak', () => {
    expect(plantingStreakText(0, 0)).toBe('Start planting today');
    expect(plantingStreakText(0, 15 * 60_000)).toBe('Bush growing');
    expect(plantingStreakText(1, HALF_TREE_MS)).toBe('1 day planting streak');
  });

  it('rejects malformed or unsupported garden data', () => {
    expect(parseGarden('{bad')).toBeNull();
    expect(parseGarden(JSON.stringify({ version: 2, startDate: '2026-11-30', days: {} }))).toBeNull();
    expect(parseGarden(JSON.stringify({ version: 1, startDate: '2026-11-30', days: { bad: 500 } }))).toEqual({
      version: 1, startDate: '2026-11-30', days: {}, updatedAt: 0,
    });
  });
});
