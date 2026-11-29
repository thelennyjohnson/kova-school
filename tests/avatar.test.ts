import { describe, expect, it } from 'vitest';
import { avatarSvg, newSeed } from '../src/core/avatar';

describe('profile picture', () => {
  it('is the same for the same seed and differs between seeds', () => {
    expect(avatarSvg(42)).toBe(avatarSvg(42));
    const set = new Set(Array.from({ length: 30 }, (_, i) => avatarSvg(i + 1)));
    expect(set.size).toBeGreaterThan(20);
  });
  it('is an svg with no emoji and no external links', () => {
    const s = avatarSvg(7);
    expect(s.startsWith('<svg')).toBe(true);
    expect(/\p{Extended_Pictographic}/u.test(s)).toBe(false);
    expect(s).not.toMatch(/href|http:\/\/(?!www\.w3\.org)/);
  });
  it('makes positive whole seeds', () => {
    const n = newSeed();
    expect(Number.isInteger(n) && n > 0).toBe(true);
  });
});
