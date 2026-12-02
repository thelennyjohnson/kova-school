import { esc, I } from '../core/dom';
import { avatarSvg } from '../core/avatar';
import { confirmLeave, type LeaveCopy } from '../core/leave';
import { defineAction, go, onRender } from '../core/router';
import { S } from '../core/state';
import { languageFor, normalizeLocale } from '../core/languages';
import { openLanguageModal } from './languagePicker';
import { plantingStreakText } from '../core/garden';
import { chosenTrack, getRepeat, isPlaying, nextTrack, onMusic, silence, toggleMusic, toggleRepeat, TRACKS } from '../core/music';

/**
 * Header profile menu (replaces the separate planting streak, XP and theme controls).
 * Avatar button shows a little XP; the drop-down shows XP, planting streak, light/dark switch, a music picker and Log out.
 * Uses existing tokens; the few new rules are the `.pm*` block at the end of kova.css.
 */
const THEME_KEY = 'kova.theme.v1';

export const streakText = plantingStreakText;
export const xpText = (n: number): string => `${Math.max(0, Math.round(n))} XP`;

export const LOGOUT_COPY: LeaveCopy = {
  title: 'Log out?',
  body: 'You are using a guest account, so your progress is saved only on this device. Logging out takes you back to the start page and keeps your progress here. Tap Continue as guest to pick up where you left off.',
  stay: 'Stay signed in',
  leave: 'Log out',
};

/** Saved theme wins; otherwise follow the device. */
export function initTheme(): void {
  let t: string | null = null;
  try { t = localStorage.getItem(THEME_KEY); } catch { /* ignore */ }
  document.documentElement.dataset.theme = t === 'dark' || t === 'light' ? t : (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
}
const isDark = (): boolean => document.documentElement.dataset.theme === 'dark';
function setTheme(t: 'light' | 'dark'): void {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem(THEME_KEY, t); } catch { /* ignore */ }
}

/** Screens that show the slim top bar instead of the full header. */
const SLIM: string[] = ['onb', 'place', 'res'];
const mount = (): HTMLElement | null => document.getElementById('pm');
const isOpen = (): boolean => document.getElementById('pmd') !== null;

const MUSIC_HINT_ID = 'music-start-hint';
let musicHintTimer: number | undefined;
let musicWasPlaying = false;

function dismissMusicHint(): void {
  if (musicHintTimer !== undefined) { window.clearTimeout(musicHintTimer); musicHintTimer = undefined; }
  document.getElementById(MUSIC_HINT_ID)?.remove();
}

function musicHintDestination(): HTMLElement | null {
  const openPlayer = document.querySelector<HTMLElement>('#pmd .pmg .pmo');
  if (openPlayer?.getClientRects().length) return openPlayer;
  const profileButton = mount()?.querySelector<HTMLElement>('.pmb');
  return profileButton?.getClientRects().length ? profileButton : null;
}

function spotlightMusicTarget(target: HTMLElement | null): void {
  if (!target?.isConnected || !target.getClientRects().length) return;
  target.classList.add('music-control-target');
  window.setTimeout(() => target.classList.remove('music-control-target'), 1800);
}

function flyMusicHint(button: HTMLButtonElement): void {
  if (!button.isConnected) return;
  if (document.activeElement === button) {
    button.addEventListener('blur', () => { if (button.isConnected) flyMusicHint(button); }, { once: true });
    return;
  }
  const start = button.getBoundingClientRect();
  const target = musicHintDestination();
  const end = target?.getBoundingClientRect();
  const fromX = start.left + start.width / 2, fromY = start.top + start.height / 2;
  const toX = end?.width ? end.left + end.width / 2 : window.innerWidth - 32;
  const toY = end?.height ? end.top + end.height / 2 : 32;
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (reduceMotion || typeof button.animate !== 'function') {
    button.remove();
    spotlightMusicTarget(target);
    return;
  }
  const animation = button.animate([
    { transform: 'translate(-50%, -50%) translate(0, 0) scale(1)', opacity: 1 },
    { transform: `translate(-50%, -50%) translate(${toX - fromX}px, ${toY - fromY}px) scale(.08) rotate(150deg)`, opacity: 0 },
  ], { duration: 760, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
  animation.onfinish = () => { button.remove(); if (isPlaying()) spotlightMusicTarget(target); };
  animation.oncancel = () => button.remove();
}

function showMusicHint(): void {
  dismissMusicHint();
  const button = document.createElement('button');
  button.type = 'button';
  button.id = MUSIC_HINT_ID;
  button.className = 'music-start-hint';
  button.dataset.a = 'music-hint-mute';
  button.setAttribute('aria-label', 'Mute background music');
  button.title = 'Mute background music';
  button.innerHTML = I('music', 'sm');
  document.body.append(button);
  musicHintTimer = window.setTimeout(() => {
    musicHintTimer = undefined;
    flyMusicHint(button);
  }, 6000);
}

function buttonHtml(open: boolean): string {
  return `<button class="pmb" data-a="pm-toggle" aria-haspopup="true" aria-expanded="${open}" aria-controls="pmd" aria-label="Profile and settings. ${esc(xpText(S.xp))}"><span class="pma">${avatarSvg(S.prof.av || 1)}</span><span class="pmx" id="pm-xp-b">${esc(xpText(S.xp))}</span>${I('chev', 'sm')}</button>`;
}

/** One compact row: the song that is playing (tap to pause or play), Next, and Repeat. Never a list, so it stays short on small screens. */
function trackRows(): string {
  const cur = chosenTrack(), on = cur !== 'mute';
  const t = TRACKS.find((x) => x.id === cur) ?? TRACKS[3]!;
  const one = getRepeat() === 'one';
  const loopLabel = one ? 'Repeating this song. Tap to play all three in turn' : 'Playing all three in turn. Tap to repeat one song';
  return `<div class="pmp"><button class="pmo" data-a="pm-play" aria-pressed="${on}" aria-label="${on ? `${t.label}, playing. Tap to pause` : 'Music is off. Tap to play'}">${I(t.icon, 'sm')}<span><b>${on ? t.label : 'Music off'}</b><small>${on ? t.note : 'Tap to play'}</small></span></button><button class="ib" data-a="pm-next" aria-label="Next song" title="Next">${I('skip', 'sm')}</button><button class="ib" data-a="pm-loop" aria-pressed="${one}" aria-label="${loopLabel}" title="${one ? 'Repeat one' : 'Play all'}">${I(one ? 'loop1' : 'loop', 'sm')}</button></div>`;
}

/** Redraw the music row; keep keyboard focus on the same control. */
function redrawMusic(action?: string): void {
  const g = document.querySelector('#pmd .pmos');
  if (!g) return;
  g.innerHTML = trackRows();
  if (action) (g.querySelector(`[data-a="${action}"]`) as HTMLElement | null)?.focus({ preventScroll: true });
}

function panelHtml(): string {
  const dark = isDark();
  const lang = languageFor(normalizeLocale(S.lang || 'en'));
  return `<div class="pmd" id="pmd" role="dialog" aria-label="Profile and settings">
<div class="pmh"><span class="pma lg">${avatarSvg(S.prof.av || 1)}</span><div><b>${esc(S.prof.name || 'Guest learner')}</b><small>Guest account, saved on this device</small></div></div>
<div class="pms"><div class="pmt"><span class="pmi x">${I('bolt', 'sm')}</span><div><b id="pm-xp">${esc(xpText(S.xp))}</b><small>Experience</small></div></div><button class="pmt pmt-button" data-go="park" data-garden-flash aria-label="${esc(streakText(S.streak))}. Open KOVA School Park"><span class="pmi tree">${I('tree', 'sm')}</span><span><b id="pm-streak" data-garden-streak>${esc(streakText(S.streak))}</b><small>Planting streak</small></span></button></div>
<div class="pmr"><span class="pml">${I(dark ? 'moon' : 'sun', 'sm')} <b>Dark mode</b></span><button class="pmw" role="switch" aria-checked="${dark}" aria-label="Dark mode" data-a="pm-theme"><i></i></button></div>
<button class="pm-lang" type="button" data-a="pm-language" aria-haspopup="dialog"><span class="pm-lang-left"><span class="pm-lang-flag" aria-hidden="true">${lang.flag}</span><span><b>Language</b><small>${esc(lang.nativeName)}</small></span></span><span class="pm-lang-change">Change ${I('chev', 'sm')}</span></button>
<div class="pmg"><span class="pml lbl">${I('music', 'sm')} Music</span><div class="pmos">${trackRows()}</div></div>
<button class="pmout" data-a="pm-logout">${I('logout', 'sm')} Log out</button></div>`;
}

function render(): void {
  const m = mount();
  if (!m) return;
  const open = isOpen();
  // Keep the panel if it is open (so focus is not lost); just refresh the numbers.
  const b = m.querySelector('.pmb');
  if (b) { b.setAttribute('aria-expanded', String(open)); const x = document.getElementById('pm-xp-b'); if (x) x.textContent = xpText(S.xp); b.setAttribute('aria-label', `Profile and settings. ${xpText(S.xp)}`); }
  else m.innerHTML = buttonHtml(open);
  const px = document.getElementById('pm-xp'); if (px) px.textContent = xpText(S.xp);
  const ps = document.getElementById('pm-streak'); if (ps) ps.textContent = streakText(S.streak);
}

function open(): void {
  const m = mount();
  if (!m || isOpen()) return;
  m.insertAdjacentHTML('beforeend', panelHtml());
  m.querySelector('.pmb')?.setAttribute('aria-expanded', 'true');
  document.addEventListener('pointerdown', outside, true);
  document.addEventListener('keydown', onKey, true);
  (document.querySelector('#pmd [data-a="pm-theme"]') as HTMLElement | null)?.focus({ preventScroll: true });
}
function close(refocus = true): void {
  document.getElementById('pmd')?.remove();
  document.removeEventListener('pointerdown', outside, true);
  document.removeEventListener('keydown', onKey, true);
  const b = mount()?.querySelector<HTMLElement>('.pmb');
  b?.setAttribute('aria-expanded', 'false');
  if (refocus) b?.focus({ preventScroll: true });
}
function outside(e: Event): void {
  const m = mount();
  if (m && !m.contains(e.target as Node)) close(false);
}
function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); close(); return; }
  if (e.key === 'Tab' && !document.getElementById('pmd')?.contains(document.activeElement) && document.activeElement !== mount()?.querySelector('.pmb')) close(false);
  if (e.key === 'Tab') {
    // Close when focus leaves the menu going forward past Log out.
    const items = [...document.querySelectorAll<HTMLElement>('#pm .pmb, #pmd button')];
    const last = items[items.length - 1];
    if (!e.shiftKey && document.activeElement === last) { close(false); }
  }
}

defineAction('pm-toggle', () => { if (isOpen()) close(); else open(); });
defineAction('pm-theme', (el) => {
  const dark = !isDark();
  setTheme(dark ? 'dark' : 'light');
  el.setAttribute('aria-checked', String(dark));
  const lab = el.closest('.pmr')?.querySelector('.pml');
  if (lab) lab.firstElementChild?.replaceWith(Object.assign(document.createElement('span'), { innerHTML: I(dark ? 'moon' : 'sun', 'sm') }).firstElementChild as Element);
});
defineAction('pm-language', () => { const trigger = mount()?.querySelector<HTMLElement>('.pmb') ?? undefined; close(false); openLanguageModal(false, trigger); });
defineAction('pm-play', () => { toggleMusic(); redrawMusic('pm-play'); });
defineAction('pm-next', () => { nextTrack(); redrawMusic('pm-next'); });
defineAction('pm-loop', () => { toggleRepeat(); redrawMusic('pm-loop'); });
defineAction('pm-logout', () => {
  close(false);
  confirmLeave(LOGOUT_COPY, () => { if (isPlaying()) silence(); go('welcome'); });
});
defineAction('music-hint-mute', (el) => {
  dismissMusicHint();
  silence();
  const profileButton = mount()?.querySelector<HTMLElement>('.pmb');
  if (profileButton?.getClientRects().length) profileButton.focus({ preventScroll: true });
  else el.blur();
});

/** Call once from main.ts after the DOM exists. */
export function mountProfile(): void {
  onRender(() => {
    // One menu, two homes: the full header, or the slim bar on onboarding, placement and results.
    const m = mount(), host = document.getElementById(SLIM.includes(S.r) ? 'tb' : 'nav');
    if (m && host && m.parentElement !== host) { if (isOpen()) close(false); host.appendChild(m); }
    if (isOpen() && mount()?.closest('[hidden]')) close(false);
    render();
  });
  musicWasPlaying = isPlaying();
  onMusic(() => {
    const playing = isPlaying();
    const g = document.querySelector('#pmd .pmos');
    if (g && !g.contains(document.activeElement)) g.innerHTML = trackRows();
    if (playing && !musicWasPlaying) showMusicHint();
    else if (!playing) dismissMusicHint();
    musicWasPlaying = playing;
  });
  render();
}
