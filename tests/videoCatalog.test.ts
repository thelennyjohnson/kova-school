import { describe, expect, it, vi } from 'vitest';
import { CONCEPTS } from '../src/data/concepts';
import { CATALOG, catalogFor } from '../src/data/videoCatalog';
import { byRating, rateVideo, ratingOf, ratingStar, starsHtml } from '../src/data/videoRatings';
import { resolveVideos } from '../src/data/videoSearch';
import { isVideoId } from '../src/data/videos';

const mem = () => { const d = new Map<string, string>(); return { getItem: (k: string) => d.get(k) ?? null, setItem: (k: string, v: string) => { d.set(k, v); } }; };

describe('Hausa video catalog', () => {
  it('uses real module ids, valid video ids, max 3 per module, no duplicates within a module', () => {
    const ids = new Set(CONCEPTS.map((c) => c.id));
    const mathsIds = new Set(CONCEPTS.filter((c) => c.subject === 'Mathematics').map((c) => c.id));
    expect(new Set(Object.keys(CATALOG.ha ?? {}))).toEqual(mathsIds);
    for (const [m, list] of Object.entries(CATALOG.ha ?? {})) {
      expect(ids.has(m), m).toBe(true);
      expect(list.length).toBeGreaterThan(0);
      expect(list.length).toBeLessThanOrEqual(3);
      expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
      for (const x of list) expect(isVideoId(x.id), x.id).toBe(true);
    }
  });
  it('uses curated Hausa videos first and searches the API for uncovered subjects', async () => {
    const f = vi.fn(async () => new Response('{"items":[]}'));
    const hit = await resolveVideos({ conceptId: 'a-diff', topic: 'x', locale: 'ha' }, { key: '12345678901', fetch: f as unknown as typeof fetch, store: null });
    expect(hit.length).toBeGreaterThan(0);
    expect(f).not.toHaveBeenCalled();
    await resolveVideos({ conceptId: 'p-motion', topic: 'x', locale: 'ha' }, { key: '12345678901', fetch: f as unknown as typeof fetch, store: null });
    expect(f).toHaveBeenCalled();
    expect(catalogFor('en', 'a-diff')).toEqual([]);
  });
});

describe('video star ratings', () => {
  it('stores 1 to 5 per video and rejects anything else', () => {
    const st = mem();
    expect(rateVideo('dQw4w9WgXcQ', 4, st)).toBe(true);
    expect(ratingOf('dQw4w9WgXcQ', st)).toBe(4);
    for (const bad of [0, 6, 2.5, NaN]) expect(rateVideo('dQw4w9WgXcQ', bad, st)).toBe(false);
    expect(rateVideo('bad', 3, st)).toBe(false);
    expect(ratingOf('dQw4w9WgXcQ', st)).toBe(4);
  });
  it('sorts best-rated first; unrated keep their hand-picked order', () => {
    const st = mem();
    const l = [{ id: 'aaaaaaaaaaa' }, { id: 'bbbbbbbbbbb' }, { id: 'ccccccccccc' }];
    expect(byRating(l, st).map((x) => x.id)).toEqual(['aaaaaaaaaaa', 'bbbbbbbbbbb', 'ccccccccccc']);
    rateVideo('ccccccccccc', 5, st); rateVideo('aaaaaaaaaaa', 1, st);
    expect(byRating(l, st).map((x) => x.id)).toEqual(['ccccccccccc', 'bbbbbbbbbbb', 'aaaaaaaaaaa']);
  });
  it('renders five buttons with the saved rating', () => {
    const st = mem(); rateVideo('dQw4w9WgXcQ', 3, st);
    const h = starsHtml('dQw4w9WgXcQ', 'Did this video help?', st);
    expect(h.match(/class="vs(?: on)?"/g)?.length).toBe(5);
    expect(h.match(/vs on/g)?.length).toBe(3);
    expect(h.match(/class="i fill"/g)?.length).toBe(3);
    expect(ratingStar(false)).toContain('href="#i-star"');
  });
});
