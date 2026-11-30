import { describe, expect, it, vi } from 'vitest';
import { streakText, xpText, LOGOUT_COPY } from '../src/screens/profile';
import { midiToHz, nextOf, parseRepeat, parseTrack, PLAYLIST, savedTrack, TRACKS } from '../src/core/music';

describe('profile menu text', () => {
  it('uses planting-streak language', () => {
    expect(streakText(0)).toBe('Start planting today');
    expect(streakText(1)).toBe('1 day planting streak');
    expect(streakText(4)).toBe('4 days planting streak');
  });
  it('formats XP and never shows negative or fractional numbers', () => {
    expect(xpText(340)).toBe('340 XP');
    expect(xpText(-5)).toBe('0 XP');
    expect(xpText(12.6)).toBe('13 XP');
  });
  it('log out copy tells a guest what happens to progress', () => {
    expect(LOGOUT_COPY.body).toMatch(/keeps your progress/);
    expect(LOGOUT_COPY.leave).toBe('Log out');
  });
});

describe('music choices', () => {
  it('offers House, Classical, Nature then Mute, in that order', () => {
    expect(TRACKS.map((t) => t.id)).toEqual(['house', 'classical', 'nature', 'mute']);
  });
  it('treats anything unknown as mute (so nothing plays by surprise)', () => {
    expect(parseTrack(null)).toBe('mute');
    expect(parseTrack('techno')).toBe('mute');
    expect(parseTrack('{"x":1}')).toBe('mute');
    for (const id of ['house', 'classical', 'nature', 'mute']) expect(parseTrack(id)).toBe(id);
  });
  it('first visit starts with House; a saved Mute stays muted', () => {
    const mem = (v: string | null) => ({ getItem: () => v, setItem: () => undefined });
    vi.stubGlobal('localStorage', mem(null));
    expect(savedTrack()).toBe('house');
    vi.stubGlobal('localStorage', mem('mute'));
    expect(savedTrack()).toBe('mute');
    vi.stubGlobal('localStorage', mem('nature'));
    expect(savedTrack()).toBe('nature');
    vi.unstubAllGlobals();
  });
  it('Next goes house, classical, nature, then back to house (and from "off" starts at the first)', () => {
    expect(PLAYLIST).toEqual(['house', 'classical', 'nature']);
    expect(nextOf('house')).toBe('classical');
    expect(nextOf('classical')).toBe('nature');
    expect(nextOf('nature')).toBe('house');
    expect(nextOf('mute')).toBe('house');
  });
  it('every song has a file slot under music/ (placeholders until the real files are added)', () => {
    for (const id of PLAYLIST) expect(TRACKS.find((t) => t.id === id)?.file).toBe(`music/${id}.mp3`);
  });
  it('repeat defaults to repeating one song; only "all" plays through the three', () => {
    expect(parseRepeat(null)).toBe('one');
    expect(parseRepeat('junk')).toBe('one');
    expect(parseRepeat('all')).toBe('all');
  });
  it('converts MIDI notes to the right pitch', () => {
    expect(midiToHz(69)).toBeCloseTo(440, 5);
    expect(midiToHz(57)).toBeCloseTo(220, 5);
    expect(midiToHz(60)).toBeCloseTo(261.626, 2);
  });
});
