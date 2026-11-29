import { concept } from './concepts';

/**
 * Video resources. TLMaths (https://www.youtube.com/@TLMaths) is one resource for the Maths and
 * mechanics modules it covers. Its coverage is A-LEVEL Maths (England), so it matches the upper modules,
 * not primary arithmetic.
 *
 * Every module with a TLMaths topic gets a search link INSIDE the channel (always valid, no video id
 * needed). A video is embedded only when its id is listed in `VIDEO_IDS`: ids could not be confirmed
 * from the build sandbox (YouTube pages are not reachable), so none are invented. To add one, paste the
 * 11-character id from the video's address (youtube.com/watch?v=ID) and its exact title.
 */
export const CHANNEL = { name: 'TLMaths', handle: '@TLMaths', url: 'https://www.youtube.com/@TLMaths', level: 'A-Level Maths (England)' } as const;

/** concept id -> the TLMaths topic to search for (names follow the topic list on tlmaths.com). */
export const TOPIC: Readonly<Record<string, string>> = {
  'm-indices': 'laws of indices',
  'a-expr': 'simplifying algebraic expressions',
  'a-expand': 'expanding brackets and factorising',
  'a-lineq': 'solving linear equations',
  'a-ineq': 'linear inequalities',
  'a-simul': 'simultaneous equations',
  'a-quad': 'quadratic equations',
  'a-seq': 'arithmetic sequences and series',
  'a-graphs': 'graphs and transformations',
  'a-log': 'exponentials and logarithms',
  'a-diff': 'differentiation',
  'a-int': 'integration',
  'g-circle': 'equation of a circle',
  'g-trig': 'trigonometry',
  's-data': 'data presentation and interpretation',
  's-prob': 'probability',
  'p-units': 'quantities and units in mechanics',
  'p-motion': 'kinematics',
  'p-uam': 'constant acceleration suvat',
  'p-forces': 'forces and Newton\'s laws',
  'p-vectors': 'vectors',
};

export interface VideoId { id: string; title: string }
/** Verified embeds: concept id -> videos. Empty until ids are supplied and checked. */
export const VIDEO_IDS: Readonly<Record<string, readonly VideoId[]>> = {};

export const isVideoId = (s: string): boolean => /^[A-Za-z0-9_-]{11}$/.test(s);
export const searchUrl = (query: string): string => `https://www.youtube.com/@TLMaths/search?query=${encodeURIComponent(query)}`;
export const watchUrl = (id: string): string => `https://www.youtube.com/watch?v=${id}`;
/** Privacy-enhanced player: nothing is loaded from YouTube until the learner taps Play. */
export const embedUrl = (id: string): string => `https://www.youtube-nocookie.com/embed/${id}?rel=0`;

export interface VideoCard {
  channel: string;
  level: string;
  topic: string;
  searchUrl: string;
  /** Verified videos to embed (may be empty). */
  videos: readonly VideoId[];
}

export function videoFor(conceptId: string): VideoCard | null {
  const topic = TOPIC[conceptId];
  if (!topic || !concept(conceptId)) return null;
  return { channel: CHANNEL.name, level: CHANNEL.level, topic, searchUrl: searchUrl(topic), videos: (VIDEO_IDS[conceptId] ?? []).filter((v) => isVideoId(v.id)) };
}
