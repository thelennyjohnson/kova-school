import { describe, expect, it } from 'vitest';
import {
  cardMode, CARD_TITLE, DISMISS_KEY, IOS_STEPS, isDismissed, isIos, LIMITS, OFFLINE_LABEL, offlineNote, offlineState, setDismissed, type Store,
} from '../src/core/pwa';

const mem = (): Store & { raw: Map<string, string> } => { const m = new Map<string, string>(); return { raw: m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { m.set(k, v); } }; };

describe('offline state', () => {
  it('is "not yet" until files are really cached, installed or not', () => {
    expect(offlineState(false, false)).toBe('not-yet');
    expect(offlineState(true, false)).toBe('not-yet');
  });
  it('is "ready" when cached in the browser and "installed" when cached and installed', () => {
    expect(offlineState(false, true)).toBe('ready');
    expect(offlineState(true, true)).toBe('installed');
  });
  it('uses the exact row labels the founder asked for', () => {
    expect(OFFLINE_LABEL).toEqual({ ready: 'Offline: ready', installed: 'Offline: installed', 'not-yet': 'Offline: not yet' });
  });
  it('explains an unsupported browser differently from "not yet"', () => {
    expect(offlineNote('not-yet', true)).toMatch(/Open KOVA once/);
    expect(offlineNote('not-yet', false)).toMatch(/cannot save/);
    expect(offlineNote('ready', true)).toMatch(/without internet/);
    expect(offlineNote('installed', true)).toMatch(/installed/);
  });
  it('states the honest limits plainly', () => {
    expect(LIMITS).toMatch(/YouTube/);
    expect(LIMITS).toMatch(/cloud AI/);
    expect(LIMITS).toMatch(/already downloaded/);
  });
});

describe('install card', () => {
  const base = { installed: false, dismissed: false, canPrompt: false, ios: false };
  it('shows only when installable, not installed and not dismissed', () => {
    expect(cardMode({ ...base, canPrompt: true })).toBe('prompt');
    expect(cardMode({ ...base, canPrompt: true, installed: true })).toBe('none');
    expect(cardMode({ ...base, canPrompt: true, dismissed: true })).toBe('none');
    expect(cardMode(base)).toBe('none');
  });
  it('gives iPhones the manual steps, since they have no install button', () => {
    expect(cardMode({ ...base, ios: true })).toBe('ios');
    expect(cardMode({ ...base, ios: true, installed: true })).toBe('none');
    expect(cardMode({ ...base, ios: true, dismissed: true })).toBe('none');
    expect(IOS_STEPS).toBe('Tap Share, then Add to Home Screen');
    expect(CARD_TITLE).toBe('Install KOVA to learn offline');
  });
  it('detects iPhone, iPad and iPadOS-as-Mac, but not a real Mac or Android', () => {
    expect(isIos('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBe(true);
    expect(isIos('Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X)')).toBe(true);
    expect(isIos('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'MacIntel', 5)).toBe(true);
    expect(isIos('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'MacIntel', 0)).toBe(false);
    expect(isIos('Mozilla/5.0 (Linux; Android 14; Pixel 8)', 'Linux armv8l', 5)).toBe(false);
  });
});

describe('dismiss flag', () => {
  it('stays dismissed after it is set', () => {
    const s = mem();
    expect(isDismissed(s)).toBe(false);
    setDismissed(s);
    expect(s.raw.get(DISMISS_KEY)).toBe('1');
    expect(isDismissed(s)).toBe(true);
  });
  it('survives missing or throwing storage', () => {
    const bad: Store = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
    expect(isDismissed(null)).toBe(false);
    expect(isDismissed(bad)).toBe(false);
    expect(() => setDismissed(bad)).not.toThrow();
    expect(() => setDismissed(null)).not.toThrow();
  });
});
