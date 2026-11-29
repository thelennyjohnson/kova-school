import { esc, I, toast } from '../core/dom';
import { defineAction } from '../core/router';
import {
  CARD_TITLE, dismissInstall, install, IOS_STEPS, LIMITS, OFFLINE_LABEL, offlineNote, offlineStatus, onPwa, registerPwa, showCard, swSupported,
} from '../core/pwa';

/**
 * Menu "Install KOVA to learn offline" card and the footer-modal "Offline: ..." row.
 * Reuses v4 classes only: `.card`, `.row`, `.btn`, `.ib`, `.xr`, `.mut`. State comes from `core/pwa.ts` (real browser facts).
 */
const CARD_LIMIT = 'YouTube videos and cloud AI still need internet.';

/** The card, or nothing. Wrapped in `display:contents` so an empty slot adds no gap to the Menu layout. */
export function installCardHtml(): string {
  const mode = showCard();
  if (mode === 'none') return '<div id="ic" style="display:contents"></div>';
  const body = mode === 'ios'
    ? `<p class="mut">${esc(IOS_STEPS)}.</p>`
    : `<p class="mut">KOVA opens without internet after one visit. Your lessons, practice questions and progress stay on this device.</p><div class="row"><button class="btn sm" data-a="pwa-install">${I('plus', 'sm')} Install KOVA</button></div>`;
  return `<div id="ic" style="display:contents"><div class="card" role="region" aria-label="${esc(CARD_TITLE)}"><div class="row" style="justify-content:space-between;align-items:flex-start;flex-wrap:nowrap"><h3 style="flex:1;min-width:0">${esc(CARD_TITLE)}</h3><button class="ib" style="flex:none" data-a="pwa-dismiss" aria-label="Dismiss: do not show this again">${I('x')}</button></div>${body}<small class="mut">${esc(CARD_LIMIT)}</small></div></div>`;
}

/** The "Offline: ready / installed / not yet" row for the footer AI status modal. */
export function offlineRowHtml(): string {
  const s = offlineStatus();
  return `<div class="xr"><b>${I(s === 'not-yet' ? 'globe' : 'check', 'sm')} ${esc(OFFLINE_LABEL[s])}</b><span>${esc(offlineNote(s, swSupported()))}</span><small class="mut">${esc(LIMITS)}</small></div>`;
}

defineAction('pwa-install', () => { void install().then((o) => { if (o === 'unavailable') toast('Use your browser menu to install KOVA'); }); });
defineAction('pwa-dismiss', () => { dismissInstall(); });

/** Call once from main.ts: registers the service worker (production only) and keeps the Menu card live. */
export function mountInstall(): void {
  onPwa(() => { const el = document.getElementById('ic'); if (el) el.outerHTML = installCardHtml(); });
  registerPwa();
}
