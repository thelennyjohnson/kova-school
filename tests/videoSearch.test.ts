import { afterEach, describe, expect, it, vi } from 'vitest';
import { genericQuery, keyOf, resolveVideos } from '../src/data/videoSearch';

const store = () => {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => { data.set(k, v); },
    data,
  };
};

afterEach(() => vi.restoreAllMocks());

describe('locale-aware YouTube search', () => {
  it('adds the selected language to each module query', () => {
    expect(genericQuery({ conceptId: 'm-fractions', topic: 'Understanding fractions', locale: 'ha' })).toBe('Understanding fractions Mathematics in Hausa');
    expect(genericQuery({ conceptId: 'm-fractions', topic: 'Understanding fractions', locale: 'yo' })).toContain('in Yoruba');
    expect(genericQuery({ conceptId: 'm-fractions', topic: 'Understanding fractions', locale: 'ar' })).toContain('in Arabic');
  });

  it('keeps the cache separate for the same concept in different languages', () => {
    expect(keyOf({ conceptId: 'm-fractions', topic: 'Fractions', locale: 'en' })).not.toBe(keyOf({ conceptId: 'm-fractions', topic: 'Fractions', locale: 'ig' }));
  });

  it('sends relevanceLanguage and stores the returned video IDs under that locale', async () => {
    const st = store();
    let requested = '';
    const fetcher = vi.fn(async (url: string | URL | Request) => {
      requested = String(url);
      return new Response(JSON.stringify({ items: [{ id: { videoId: 'dQw4w9WgXcQ' }, snippet: { title: 'Fractions in Igbo', channelTitle: 'KOVA' } }] }), { status: 200 });
    }) as unknown as typeof fetch;
    const found = await resolveVideos({ conceptId: 'm-fractions', topic: 'Understanding fractions', locale: 'ig' }, { key: '12345678901', fetch: fetcher, store: st, now: 1000 });
    expect(requested).toContain('relevanceLanguage=ig');
    expect(decodeURIComponent(requested)).toContain('in Igbo');
    expect(found[0]?.id).toBe('dQw4w9WgXcQ');
    expect(st.data.get('kova.vcache.v2')).toContain('ig:m-fractions');
  });

  it('omits the relevance-language filter for Hausa while keeping the Hausa query phrase', async () => {
    let requested = '';
    const fetcher = vi.fn(async (url: string | URL | Request) => {
      requested = String(url);
      return new Response(JSON.stringify({ items: [] }), { status: 200 });
    }) as unknown as typeof fetch;
    await resolveVideos({ conceptId: 'm-fractions', topic: 'Understanding fractions', locale: 'ha' }, { key: '12345678901', fetch: fetcher, store: null });
    expect(requested).not.toContain('relevanceLanguage=');
    expect(decodeURIComponent(requested)).toContain('q=Understanding fractions Mathematics in Hausa');
    expect(decodeURIComponent(requested)).not.toContain('students');
  });

  it('uses the YouTube language code required for Simplified Chinese', async () => {
    let requested = '';
    const fetcher = vi.fn(async (url: string | URL | Request) => {
      requested = String(url);
      return new Response(JSON.stringify({ items: [] }), { status: 200 });
    }) as unknown as typeof fetch;
    await resolveVideos({ topic: 'Counting', locale: 'zh-Hans' }, { key: '12345678901', fetch: fetcher, store: null });
    expect(requested).toContain('relevanceLanguage=zh-Hans');
  });
});
