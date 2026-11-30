export const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document): T | null => r.querySelector<T>(s);
export const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document): T[] => [...r.querySelectorAll<T>(s)];

const PNG_ICONS: Record<string, string> = {
  home: 'home', tracks: 'tracks', bot: 'kova-ai', 'kova-ai': 'kova-ai', chart: 'report', report: 'report',
  users: 'community', community: 'community', shield: 'privacy', privacy: 'privacy', school: 'schools', schools: 'schools',
  flame: 'streak', bolt: 'xp', star: 'level', award: 'award', medal: 'medal', trophy: 'trophy',
  target: 'placement', bulb: 'explain', camera: 'photo',
  'track-math': 'track-math', 'track-physics': 'track-physics', 'track-english': 'track-english',
};

/** Use supplied KOVA PNG art where available; preserve the existing SVG for all other symbols. */
export const I = (n: string, c = ''): string => PNG_ICONS[n]
  ? `<img class="i ${c} asset-icon" src="/icons/${PNG_ICONS[n]}.png" alt="" aria-hidden="true">`
  : `<svg class="i ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
/** Mascot helper: identical markup to the v4 HTML. */
export const K = (c = 'masc'): string => `<svg class="${c}" aria-hidden="true"><use href="#kovi"/></svg>`;

export const esc = (x: unknown): string =>
  String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

const pad = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = (): string => pad(new Date());
export const yest = (): string => pad(new Date(Date.now() - 864e5));

let toastTimer: number | undefined;
export const toast = (m: string): void => {
  const t = $('#toast');
  if (!t) return;
  t.textContent = m;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => t.classList.remove('on'), 2200);
};
