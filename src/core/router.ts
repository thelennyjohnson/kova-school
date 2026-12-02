import { $, $$, I, toast } from './dom';
import { pauseMusicForPark, resumeMusicAfterPark } from './music';
import { flushGarden } from './garden';
import { S, save, type Route } from './state';
import { localizeRenderedUi } from '../i18n/page';

export type Screen = () => string;
export type Action = (el: HTMLElement) => void;

const screens = new Map<Route, Screen>();
const actions = new Map<string, Action>();
/** Hooks run after each render (focus handling, per-screen wiring). */
const afterRender: Array<() => void> = [];

export const defineScreen = (r: Route, fn: Screen): void => { screens.set(r, fn); };
export const defineAction = (name: string, fn: Action): void => { actions.set(name, fn); };
export const onRender = (fn: () => void): void => { afterRender.push(fn); };

if (typeof document !== 'undefined') {
  document.addEventListener('load', (event) => {
    const frame = event.target;
    if (!(frame instanceof HTMLIFrameElement) || !frame.classList.contains('yt-player')) return;
    const box = frame.closest<HTMLElement>('.yt-frame');
    if (box) { box.classList.add('ready'); box.setAttribute('aria-busy', 'false'); }
  }, true);
}

export const NAV: Array<[Route, string, string]> = [['menu', 'home', 'Menu'], ['tracks', 'tracks', 'Tracks'], ['tutor', 'bot', 'KOVA AI'], ['report', 'chart', 'Report']];
const BARE: Route[] = ['welcome', 'onb', 'place', 'res', 'park'];

export function go(r: Route, x?: number): void {
  if (S.r !== 'park' && r === 'park') { flushGarden(); pauseMusicForPark(); }
  else if (S.r === 'park' && r !== 'park') resumeMusicAfterPark();
  S.cfm = '';
  S.r = r;
  if (x !== undefined) S.li = x;
  render();
}

export function render(): void {
  save();
  const bare = BARE.includes(S.r);
  const park = S.r === 'park';
  const nav = $('#nav'), bb = $('#bb'), vmicw = $('#vmicw');
  // `.nav{display:flex}` in the v4 CSS beats the hidden attribute, so hide explicitly too.
  if (nav) { nav.hidden = bare; nav.style.display = bare ? 'none' : ''; }
  const gardenLink = $('#garden-quick');
  if (gardenLink) { gardenLink.hidden = bare; gardenLink.style.display = bare ? 'none' : ''; }
  if (vmicw) vmicw.hidden = bare;
  if (bb) { bb.hidden = bare; bb.style.display = bare ? 'none' : ''; }
  const aiFooter = $('#aif');
  if (aiFooter) { aiFooter.hidden = park; aiFooter.style.display = park ? 'none' : ''; }
  document.body.classList.toggle('park-open', park);
  // Onboarding and placement have no full nav, but still get a slim bar with the logo (not on the welcome page itself).
  const tb = $('#tb');
  if (tb) { const show = bare && S.r !== 'welcome' && !park; tb.hidden = !show; tb.style.display = show ? '' : 'none'; }
  const lk = NAV.map(([k, i, l]) => `<button class="${S.r === k || (k === 'tutor' && S.r === 'chatview') ? 'on' : ''}" data-go="${k}">${I(i, 'sm')}${l}</button>`).join('');
  const lkEl = $('#lk');
  if (lkEl) lkEl.innerHTML = lk;
  if (bb) bb.innerHTML = lk.replace(/sm/g, '');
  const app = $('#app');
  const screen = screens.get(S.r);
  if (app) { app.removeAttribute('aria-busy'); app.innerHTML = screen ? screen() : pending(); }
  localizeRenderedUi(document);
  window.scrollTo(0, 0);
  // Arrow-key navigation across the menu tiles (same behaviour as v4).
  $$('.tile').forEach((b) => {
    b.onkeydown = (e) => {
      const t = $$('.tile'), i = t.indexOf(b);
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); t[(i + 1) % t.length]?.focus(); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); t[(i + t.length - 1) % t.length]?.focus(); }
    };
  });
  afterRender.forEach((fn) => fn());
}

/** Screens not ported yet render this neutral card. Removed as chunks land. */
const pending = (): string =>
  `<section class="stack" style="margin:auto;max-width:560px;gap:16px"><h2>This screen is on its way</h2><button class="btn lg" data-go="${S.goal ? 'menu' : 'welcome'}">Back</button></section>`;

/** One delegated listener replaces every inline onclick from the v4 HTML. */
export function wire(): void {
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement | null;
    const g = t?.closest<HTMLElement>('[data-go]');
    if (g) { go(g.dataset.go as Route, g.dataset.x !== undefined ? Number(g.dataset.x) : undefined); return; }
    const a = t?.closest<HTMLElement>('[data-a]');
    if (a && a.dataset.a) { actions.get(a.dataset.a)?.(a); return; }
    const m = t?.closest<HTMLElement>('[data-toast]');
    if (m && m.dataset.toast) toast(m.dataset.toast);
  });
  document.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement | HTMLSelectElement | null;
    const a = t?.closest<HTMLElement>('[data-change]');
    if (a && a.dataset.change) actions.get(a.dataset.change)?.(a);
  });
}
