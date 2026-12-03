/**
 * Star ratings (1 to 5) per video, kept on this device only (no personal data, guests included).
 * Everything goes through rateVideo/ratingOf/byRating, so a shared backend can replace the storage later
 * without touching the lesson screens.
 */
export const RATING_KEY = 'kova.vrate.v1';
type Store = Pick<Storage, 'getItem' | 'setItem'>;
const defaultStore = (): Store | null => { try { return globalThis.localStorage ?? null; } catch { return null; } };

const read = (st: Store | null): Record<string, number> => {
  try { const d = JSON.parse(st?.getItem(RATING_KEY) ?? '{}') as Record<string, number>; return d && typeof d === 'object' ? d : {}; } catch { return {}; }
};
const valid = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 5;

export const ratingOf = (id: string, st: Store | null = defaultStore()): number => { const n = read(st)[id]; return valid(n) ? n : 0; };

export const ratingStar = (filled: boolean): string =>
  `<svg class="i${filled ? ' fill' : ''}" aria-hidden="true"><use href="#i-star"/></svg>`;

export function rateVideo(id: string, stars: number, st: Store | null = defaultStore()): boolean {
  if (!valid(stars) || !/^[A-Za-z0-9_-]{11}$/.test(id) || !st) return false;
  try { st.setItem(RATING_KEY, JSON.stringify({ ...read(st), [id]: stars })); return true; } catch { return false; }
}

/** Best-rated first. Unrated videos count as 3 and ties keep their order, so hand-picked order stays first. */
export function byRating<T extends { id: string }>(list: readonly T[], st: Store | null = defaultStore()): T[] {
  const r = read(st);
  const score = (x: T): number => (valid(r[x.id]) ? (r[x.id] as number) : 3);
  return list.map((x, i) => ({ x, i })).sort((a, b) => score(b.x) - score(a.x) || a.i - b.i).map((e) => e.x);
}

/** The star row. Rendered under each video; tapping a star updates it in place. */
export function starsHtml(id: string, label: string, st: Store | null = defaultStore()): string {
  const cur = ratingOf(id, st);
  const btns = [1, 2, 3, 4, 5].map((n) => `<button type="button" class="vs${n <= cur ? ' on' : ''}" data-a="vid-rate" data-v="${id}" data-n="${n}" aria-label="${n} / 5" aria-pressed="${n === cur}">${ratingStar(n <= cur)}</button>`).join('');
  return `<div class="vr" role="group" aria-label="${label}"><small class="mut">${label}</small><div class="vs-row">${btns}</div></div>`;
}
