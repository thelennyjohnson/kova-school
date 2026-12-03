import { CONCEPTS } from './concepts';
import { isVideoId, searchUrl, TOPIC, VIDEO_IDS, type VideoId } from './videos';
import { normalizeLocale, languageFor, youtubeLanguageCode, type Locale } from '../core/languages';
import { catalogFor } from './videoCatalog';
import { byRating } from './videoRatings';

/**
 * Finds videos for a topic. Order: ids we stored by hand (videoCatalog.ts per language, VIDEO_IDS for English), the 30-day cache, then the
 * YouTube Data API (needs VITE_YOUTUBE_API_KEY; one search costs 100 of the default 10,000 daily units,
 * and every result is cached, so a topic is searched about once a month per browser).
 * Maths topics that TLMaths covers look for TLMaths videos first. Without a key and no curated entry, the learner gets a search link.
 */
export interface Spec {
  /** Cache key and TLMaths lookup. */
  conceptId?: string;
  /** Text to search for when no concept is known. */
  topic: string;
  /** Selected language: used in the query and cache key; Hausa skips the API relevance setting. */
  locale?: Locale;
}

export interface Found extends VideoId { channel?: string }

export const VCACHE_KEY = 'kova.vcache.v3';
const DAY = 86_400_000;
const TTL = 30 * DAY;

type Store = Pick<Storage, 'getItem' | 'setItem'>;
const defaultStore = (): Store | null => { try { return globalThis.localStorage ?? null; } catch { return null; } };

interface Entry { t: number; v: Found[] }
const readCache = (st: Store | null): Record<string, Entry> => {
  try { const d = JSON.parse(st?.getItem(VCACHE_KEY) ?? '{}') as Record<string, Entry>; return d && typeof d === 'object' ? d : {}; } catch { return {}; }
};

export const keyOf = (s: Spec): string => `${normalizeLocale(s.locale)}:${(s.conceptId ?? s.topic).toLowerCase()}`;

/** Plain-text query for the general search. */
export function genericQuery(s: Spec): string {
  const language = languageFor(s.locale).searchName;
  const c = s.conceptId ? CONCEPTS.find((x) => x.id === s.conceptId) : undefined;
  // Hausa searches mirror short manual queries; omit the extra subject and simplify calculus module names.
  const topic = c
    ? normalizeLocale(s.locale) === 'ha'
      ? (/\bcalculus\b/i.test(c.name) ? 'calculus' : c.name.replace(/\s*\([^)]*\)/g, '').trim())
      : `${c.name} ${c.subject}`
    : s.topic;
  return `${topic} in ${language}`;
}

/** Where the learner can search by hand: TLMaths' own channel for topics it covers, else YouTube. */
export function fallbackUrl(s: Spec): string {
  const t = normalizeLocale(s.locale) === 'en' && s.conceptId ? TOPIC[s.conceptId] : undefined;
  return t ? searchUrl(`${t} in English`) : `https://www.youtube.com/results?search_query=${encodeURIComponent(genericQuery(s))}`;
}

interface ApiItem { id?: { videoId?: unknown }; snippet?: { title?: unknown; channelTitle?: unknown } }

/** Defensive parse of a YouTube search response. */
export function parseSearch(json: unknown): Found[] {
  const items = (json as { items?: unknown })?.items;
  if (!Array.isArray(items)) return [];
  const out: Found[] = [];
  for (const it of items as ApiItem[]) {
    const id = it?.id?.videoId, title = it?.snippet?.title, channel = it?.snippet?.channelTitle;
    if (typeof id !== 'string' || !isVideoId(id) || typeof title !== 'string') continue;
    out.push({ id, title: title.replace(/&amp;|&#39;|&quot;/g, (m) => ({ '&amp;': '&', '&#39;': '\'', '&quot;': '"' })[m] as string).slice(0, 120), channel: typeof channel === 'string' ? channel : undefined });
  }
  return out;
}

async function search(q: string, key: string, f: typeof fetch, locale: Locale): Promise<Found[]> {
  const relevance = locale === 'ha' ? '' : `&relevanceLanguage=${encodeURIComponent(youtubeLanguageCode(locale))}`;
  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=8&videoEmbeddable=true&safeSearch=strict${relevance}&q=${encodeURIComponent(q)}&key=${encodeURIComponent(key)}`;
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 6000);
  try {
    const r = await f(url, { signal: ctl.signal });
    return r.ok ? parseSearch(await r.json()) : [];
  } catch { return []; } finally { clearTimeout(t); }
}

export interface Opts { key?: string; fetch?: typeof fetch; store?: Store | null; now?: number }

const apiKey = (): string | undefined => {
  const k = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_YOUTUBE_API_KEY;
  return k && k.length > 10 ? k : undefined;
};

export async function resolveVideos(s: Spec, o: Opts = {}): Promise<Found[]> {
  const locale = normalizeLocale(s.locale);
  const spec: Spec = { ...s, locale };
  const hand: Found[] = locale === 'en' && s.conceptId ? (VIDEO_IDS[s.conceptId] ?? []).filter((v) => isVideoId(v.id)) : catalogFor(locale, s.conceptId);
  if (hand.length) return byRating(hand);
  const st = o.store === undefined ? defaultStore() : o.store;
  const now = o.now ?? Date.now();
  const k = keyOf(spec);
  const cached = readCache(st)[k];
  if (cached && now - cached.t < TTL && cached.v.length) return cached.v;
  const key = o.key ?? apiKey();
  if (!key) return [];
  const f = o.fetch ?? globalThis.fetch.bind(globalThis);
  const tl = locale === 'en' && s.conceptId ? TOPIC[s.conceptId] : undefined;
  const mine = tl ? (await search(`TLMaths ${tl} in English`, key, f, locale)).filter((v) => /tlmaths/i.test(v.channel ?? '')) : [];
  const rest = mine.length >= 3 ? [] : await search(genericQuery(spec), key, f, locale);
  const seen = new Set<string>();
  const all = [...mine, ...rest].filter((v) => (seen.has(v.id) ? false : (seen.add(v.id), true))).slice(0, 6);
  if (all.length && st) {
    try { st.setItem(VCACHE_KEY, JSON.stringify({ ...readCache(st), [k]: { t: now, v: all } })); } catch { /* storage full */ }
  }
  return all;
}
