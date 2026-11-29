/**
 * Offline PWA: install prompt, "installed" and "offline ready" detection.
 * The pure helpers at the top are unit-tested; the browser glue below only feeds them real facts
 * (display-mode, the Cache Storage the service worker filled, the `beforeinstallprompt` event). Nothing is assumed.
 */
export const CACHE_PREFIX = 'kova-shell-';
export const DISMISS_KEY = 'kova.pwa.dismissed.v1';

export type OfflineState = 'ready' | 'installed' | 'not-yet';
export type CardMode = 'none' | 'prompt' | 'ios';
export interface Store { getItem(k: string): string | null; setItem(k: string, v: string): void }

/** The honest limits, shown next to every offline claim. */
export const LIMITS = 'YouTube videos and cloud AI still need internet. On-device AI works offline only if the model is already downloaded.';
export const CARD_TITLE = 'Install KOVA to learn offline';
export const IOS_STEPS = 'Tap Share, then Add to Home Screen';

export const OFFLINE_LABEL: Record<OfflineState, string> = {
  ready: 'Offline: ready',
  installed: 'Offline: installed',
  'not-yet': 'Offline: not yet',
};

/** iPhones and iPads (iPadOS reports itself as a Mac, so touch points tell them apart). */
export function isIos(ua: string, platform = '', touchPoints = 0): boolean {
  return /iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && touchPoints > 1);
}

/** "installed" only counts when the offline files are really saved: the row is a claim about opening without internet. */
export function offlineState(installed: boolean, cached: boolean): OfflineState {
  if (!cached) return 'not-yet';
  return installed ? 'installed' : 'ready';
}

export function offlineNote(state: OfflineState, supported: boolean): string {
  if (state === 'installed') return 'KOVA is installed and opens without internet. Your lessons, practice questions and progress are on this device.';
  if (state === 'ready') return 'KOVA is saved on this device and opens without internet. Lessons, practice questions and progress work offline.';
  return supported
    ? 'Not saved for offline use yet. Open KOVA once with internet, then wait a moment, and it will be.'
    : 'This browser or this address cannot save KOVA for offline use (it needs a secure https address and a recent browser).';
}

/** Which install card to show on the Menu, if any. The browser prompt wins; iPhones get the manual steps. */
export function cardMode(o: { installed: boolean; dismissed: boolean; canPrompt: boolean; ios: boolean }): CardMode {
  if (o.installed || o.dismissed) return 'none';
  if (o.canPrompt) return 'prompt';
  if (o.ios) return 'ios';
  return 'none';
}

export function isDismissed(store: Store | null): boolean {
  try { return store?.getItem(DISMISS_KEY) === '1'; } catch { return false; }
}
export function setDismissed(store: Store | null): void {
  try { store?.setItem(DISMISS_KEY, '1'); } catch { /* private mode: the card just returns next visit */ }
}

/* ---------- browser glue ---------- */

interface InstallEvent extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }
interface Snap { installed: boolean; cached: boolean; canPrompt: boolean; supported: boolean }

const snap: Snap = { installed: false, cached: false, canPrompt: false, supported: true };
let deferred: InstallEvent | null = null;
let dismissed = false;
const subs: Array<() => void> = [];
const emit = (): void => { subs.forEach((f) => f()); };
const store = (): Store | null => { try { return globalThis.localStorage ?? null; } catch { return null; } };

export const onPwa = (fn: () => void): void => { subs.push(fn); };
export const canInstall = (): boolean => snap.canPrompt;
export const isInstalled = (): boolean => snap.installed;
export const offlineReady = (): boolean => snap.cached;
export const swSupported = (): boolean => snap.supported;
export const offlineStatus = (): OfflineState => offlineState(snap.installed, snap.cached);
export const showCard = (): CardMode => cardMode({ installed: snap.installed, dismissed, canPrompt: snap.canPrompt, ios: onIos() });

export function onIos(): boolean {
  return typeof navigator !== 'undefined' && isIos(navigator.userAgent, navigator.platform, navigator.maxTouchPoints);
}

export function dismissInstall(): void { dismissed = true; setDismissed(store()); emit(); }

/** Opens the browser's own install dialog. Only works after `beforeinstallprompt` and a tap. */
export async function install(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  const e = deferred;
  if (!e) return 'unavailable';
  deferred = null;
  snap.canPrompt = false;
  emit();
  try { await e.prompt(); return (await e.userChoice).outcome; } catch { return 'unavailable'; }
}

function standalone(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean };
  return matchMedia('(display-mode: standalone)').matches || nav.standalone === true;
}

/** True when the service worker's cache really holds files (checked, not assumed). */
async function shellCached(): Promise<boolean> {
  try {
    for (const k of await caches.keys()) {
      if (k.startsWith(CACHE_PREFIX) && (await (await caches.open(k)).keys()).length > 0) return true;
    }
  } catch { /* Cache Storage blocked */ }
  return false;
}

async function recheck(): Promise<void> {
  const cached = await shellCached();
  if (cached !== snap.cached) { snap.cached = cached; emit(); }
}

/** Call once from main.ts. Registers the service worker in production builds only, so `npm run dev` never caches. */
export function registerPwa(): void {
  if (typeof window === 'undefined') return;
  dismissed = isDismissed(store());
  snap.installed = standalone();
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as InstallEvent; snap.canPrompt = true; emit(); });
  window.addEventListener('appinstalled', () => { deferred = null; snap.canPrompt = false; snap.installed = true; emit(); });
  matchMedia('(display-mode: standalone)').addEventListener?.('change', () => { snap.installed = standalone(); emit(); });
  if (!('serviceWorker' in navigator)) { snap.supported = false; emit(); return; }
  if (!import.meta.env.PROD) { emit(); return; } // `npm run dev`: no service worker, nothing cached
  const start = (): void => {
    navigator.serviceWorker.register('./sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then(recheck)
      .catch(() => { snap.supported = false; emit(); });
  };
  // After load, so saving the app never competes with the first paint on a slow connection.
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
  // A second visit is the first time many browsers let us read a full cache: check again whenever the tab returns.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) void recheck(); });
}
