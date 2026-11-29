import { beforeEach, describe, expect, it } from 'vitest';
import { _testReset, answered, avgMs, deviceShare, emptyTotals, getDevice, getLast, getSession, getTotal, parseTotals, record, resetTotals, setDevice, sum } from '../src/ai/stats';
import { activeSource, footerHtml, modalBody } from '../src/screens/aistatus';

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, raw: m }; };

describe('ai stats', () => {
  let st: ReturnType<typeof mem>;
  beforeEach(() => { st = mem(); _testReset(st); });

  it('counts each source and fallback by feature, with timing', () => {
    record('tutor', 'on_device', 900);
    record('tutor', 'in_cloud', 2100);
    record('explain', 'on_device', 1100);
    record('questions', null, 500);
    const c = sum(getSession());
    expect(c).toEqual({ on_device: 2, in_cloud: 1, fallback: 1 });
    expect(getSession().by.tutor).toEqual({ on_device: 1, in_cloud: 1, fallback: 0 });
    expect(answered(c)).toBe(3);
    expect(deviceShare(c)).toBe(67);
    expect(avgMs(getSession(), 'on_device')).toBe(1000);
    expect(avgMs(getSession(), 'in_cloud')).toBe(2100);
    expect(getLast()?.source).toBeNull();
  });

  it('failures do not add to timing and an empty state has no share', () => {
    expect(deviceShare(sum(emptyTotals()))).toBe(0);
    record('game', null, 9000);
    expect(avgMs(getSession(), 'on_device')).toBe(0);
    expect(avgMs(getSession(), 'in_cloud')).toBe(0);
  });

  it('keeps all-time totals across reloads but the session starts fresh', () => {
    record('tutor', 'in_cloud', 1500);
    _testReset(st);
    expect(sum(getTotal()).in_cloud).toBe(1);
    expect(sum(getSession()).in_cloud).toBe(0);
  });

  it('survives corrupt or hostile storage', () => {
    expect(sum(parseTotals('{oops'))).toEqual({ on_device: 0, in_cloud: 0, fallback: 0 });
    expect(sum(parseTotals(JSON.stringify({ by: { tutor: { on_device: -4, in_cloud: 'x', fallback: 2.9 } } })))).toEqual({ on_device: 0, in_cloud: 0, fallback: 2 });
  });

  it('works without storage and can be reset', () => {
    _testReset(null);
    record('lesson', 'on_device', 10);
    expect(sum(getSession()).on_device).toBe(1);
    resetTotals();
    expect(sum(getTotal())).toEqual({ on_device: 0, in_cloud: 0, fallback: 0 });
    expect(getLast()).toBeNull();
  });

  it('tracks the device model state and clamps progress', () => {
    setDevice('downloading', 1.7);
    expect(getDevice()).toMatchObject({ status: 'downloading', progress: 1 });
    setDevice('ready', 1);
    expect(getDevice().status).toBe('ready');
  });
});

describe('ai status panel text', () => {
  beforeEach(() => { _testReset(mem(), true); });

  it('says offline bank when no keys are set', () => {
    expect(activeSource(false).text).toBe('Offline bank');
    expect(modalBody(false)).toContain('offline question bank');
    expect(footerHtml(false)).toContain('Offline bank');
  });

  it('follows the last real source', () => {
    record('tutor', 'on_device', 800);
    expect(activeSource(true).kind).toBe('device');
    expect(footerHtml(true)).toContain('1 on device, 0 cloud');
    record('tutor', 'in_cloud', 1800);
    expect(activeSource(true).kind).toBe('cloud');
    expect(modalBody(true)).toContain('mixing both');
    record('explain', null, 300);
    expect(activeSource(true).kind).toBe('fallback');
  });

  it('shows download progress before any answer', () => {
    setDevice('downloading', 0.42);
    expect(activeSource(true).text).toBe('Downloading 42%');
    expect(modalBody(true)).toContain('42%');
    expect(modalBody(true)).toContain('role="progressbar"');
  });

  it('offers the model download only when it can work', () => {
    expect(modalBody(true)).toContain('data-a="ai-warm"');
    _testReset(mem(), false);
    expect(modalBody(true)).not.toContain('data-a="ai-warm"');
    expect(modalBody(true)).toContain('cannot run it');
  });

  it('claims on-device privacy only when on-device answers exist', () => {
    expect(modalBody(true)).not.toContain('not sent to a server');
    record('tutor', 'on_device', 700);
    expect(modalBody(true)).toContain('not sent to a server');
  });
});
