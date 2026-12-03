import { describe, expect, it } from 'vitest';
import { EVENING, KIND_LINE, MORNING, periodOf, quoteFor } from '../src/core/quotes';
import { fallbackUrl, genericQuery, parseSearch, resolveVideos, VCACHE_KEY } from '../src/data/videoSearch';
import { explainParts } from '../src/screens/explain';
import { localQuestion } from '../src/data/conceptBank';

describe('footer quotes', () => {
  it('are short enough for about three lines on a phone, and every one is credited', () => {
    for (const q of [...MORNING, ...EVENING]) {
      expect(q.text.length, q.text).toBeLessThanOrEqual(100);
      expect(q.by.length).toBeGreaterThan(2);
      expect(q.by.length).toBeLessThanOrEqual(28);
    }
    expect(new Set([...MORNING, ...EVENING].map((q) => q.text)).size).toBe(MORNING.length + EVENING.length);
    expect(KIND_LINE).toBe('Take as much time as you need. ❤️');
  });
  it('morning until 14:59, evening from 15:00 to 03:59', () => {
    expect(periodOf(new Date(2026, 10, 28, 8))).toBe('morning');
    expect(periodOf(new Date(2026, 10, 28, 4, 0))).toBe('morning');
    expect(periodOf(new Date(2026, 10, 28, 14, 59))).toBe('morning');
    expect(periodOf(new Date(2026, 10, 28, 15))).toBe('evening');
    expect(periodOf(new Date(2026, 10, 28, 23))).toBe('evening');
    expect(periodOf(new Date(2026, 10, 28, 3, 59))).toBe('evening');
  });
  it('one quote per period, stable within it, new the next day and different between morning and evening', () => {
    const m1 = quoteFor(new Date(2026, 10, 28, 7)), m2 = quoteFor(new Date(2026, 10, 28, 12));
    const e1 = quoteFor(new Date(2026, 10, 28, 19)), e2 = quoteFor(new Date(2026, 10, 28, 22));
    expect(m1).toBe(m2); expect(e1).toBe(e2); expect(m1).not.toBe(e1);
    expect(quoteFor(new Date(2026, 10, 29, 7))).not.toBe(m1);
    const seen = new Set<string>();
    for (let d = 0; d < MORNING.length; d++) seen.add(quoteFor(new Date(2026, 10, 1 + d, 7)).text);
    expect(seen.size).toBe(MORNING.length);
  });
});

describe('video lookup', () => {
  const items = (n: number, channel = 'Other') => ({ items: Array.from({ length: n }, (_, i) => ({ id: { videoId: `abcdefghi${String(i).padStart(2, '0')}` }, snippet: { title: `Video &amp; ${i}`, channelTitle: channel } })) });
  const mem = () => { const m: Record<string, string> = {}; return { getItem: (k: string) => m[k] ?? null, setItem: (k: string, v: string) => { m[k] = v; }, m }; };

  it('parses defensively and drops bad ids', () => {
    expect(parseSearch(null)).toEqual([]);
    expect(parseSearch({ items: [{ id: { videoId: 'bad' }, snippet: { title: 'x' } }] })).toEqual([]);
    expect(parseSearch(items(2))[0]).toMatchObject({ id: 'abcdefghi00', title: 'Video & 0' });
  });
  it('without a key: no network, a search link instead', async () => {
    let called = 0;
    const r = await resolveVideos({ conceptId: 'a-quad', topic: 'x' }, { key: '', fetch: (async () => { called++; return new Response('{}'); }) as typeof fetch, store: mem() });
    expect(r).toEqual([]); expect(called).toBe(0);
    expect(fallbackUrl({ conceptId: 'a-quad', topic: 'x' })).toContain('/@TLMaths/search?query=quadratic');
    expect(fallbackUrl({ conceptId: 'e-nouns', topic: 'x' })).toContain('youtube.com/results?search_query=Nouns');
    expect(genericQuery({ conceptId: 'e-nouns', topic: 'x' })).toContain('English');
    expect(genericQuery({ conceptId: 'a-diff', topic: 'x', locale: 'ha' })).toBe('calculus in Hausa');
    expect(genericQuery({ conceptId: 'm-number', topic: 'x', locale: 'ha' })).toBe('Place value and rounding in Hausa');
    expect(genericQuery({ conceptId: 'e-nouns', topic: 'x', locale: 'en' })).toBe('Nouns and pronouns English in English');
  });
  it('TLMaths videos first on topics it covers, other videos after, then cached', async () => {
    const st = mem(); let calls = 0;
    const f = (async (u: string) => { calls++; return new Response(JSON.stringify(decodeURIComponent(u).includes('q=TLMaths') ? items(1, 'TLMaths') : items(3))); }) as unknown as typeof fetch;
    const r = await resolveVideos({ conceptId: 'a-quad', topic: 'x' }, { key: 'k'.repeat(20), fetch: f, store: st });
    expect(r[0]?.channel).toBe('TLMaths');
    expect(r.length).toBeGreaterThan(1);
    expect(new Set(r.map((v) => v.id)).size).toBe(r.length);
    expect(calls).toBe(2);
    const again = await resolveVideos({ conceptId: 'a-quad', topic: 'x' }, { key: 'k'.repeat(20), fetch: f, store: st });
    expect(again).toEqual(r); expect(calls).toBe(2);
    expect(st.m[VCACHE_KEY]).toBeDefined();
    // expired after 30 days
    await resolveVideos({ conceptId: 'a-quad', topic: 'x' }, { key: 'k'.repeat(20), fetch: f, store: st, now: Date.now() + 31 * 86_400_000 });
    expect(calls).toBe(4);
  });
  it('failures give no videos and are not cached', async () => {
    const st = mem();
    const r = await resolveVideos({ conceptId: 'e-nouns', topic: 'x' }, { key: 'k'.repeat(20), fetch: (async () => { throw new Error('offline'); }) as typeof fetch, store: st });
    expect(r).toEqual([]); expect(st.m[VCACHE_KEY]).toBeUndefined();
  });
});

describe('explain more content', () => {
  it('right or wrong, shows the learner answer, the correct answer, why, the idea, an example and prerequisites', () => {
    const q = localQuestion('a-quad', 2, () => 0.3, [])!;
    for (const ok of [true, false]) {
      const p = explainParts({ title: q.topic, conceptId: 'a-quad', q, picked: ok ? q.answer : 'nope', ok });
      expect(p.rows[0]).toContain(ok ? '(correct)' : 'nope');
      expect(p.rows.at(-1)).toBe(`Correct answer: ${q.answer}`);
      expect(p.body.length).toBeGreaterThanOrEqual(3);
      expect(p.builtOn.length).toBeGreaterThan(0);
    }
    expect(explainParts({ title: 't', q, picked: '' }).rows[0]).toBe('Your answer: I did not know yet');
  });
  it('a lesson (no question) still explains the module', () => {
    const p = explainParts({ title: 'Quadratics', conceptId: 'a-quad' });
    expect(p.rows).toEqual([]);
    expect(p.body.length).toBe(2);
  });
});
