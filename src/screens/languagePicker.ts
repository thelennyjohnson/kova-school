import { esc, I, toast } from '../core/dom';
import { LANGUAGES, isLocaleReady, languageFor, normalizeLocale, type Locale } from '../core/languages';
import { defineAction, render } from '../core/router';
import { S, save } from '../core/state';
import { localizeRenderedUi } from '../i18n/page';
import { t } from '../i18n/text';

let opener: HTMLElement | null = null;
let firstRun = false;

const savedLocale = (): Locale => normalizeLocale(S.lang || 'en');

export function applySavedLanguage(): void {
  const option = languageFor(S.lang || 'en');
  document.documentElement.lang = option.code;
  document.documentElement.dir = option.direction;
}

const PICKER_ORDER: Locale[] = ['en', 'ha', 'yo', 'ig', 'es', 'zh-Hans', 'hi'];
const COMING_SOON = new Set<Locale>(['es', 'zh-Hans', 'hi']);

function countryIcon(code: Locale): string {
  const flag = code === 'en'
    ? '<rect width="24" height="16" fill="#1b3f8b"/><path d="M0 0l24 16M24 0L0 16" stroke="#fff" stroke-width="4"/><path d="M0 0l24 16M24 0L0 16" stroke="#c8102e" stroke-width="1.5"/><path d="M12 0v16M0 8h24" stroke="#fff" stroke-width="6"/><path d="M12 0v16M0 8h24" stroke="#c8102e" stroke-width="2.5"/>'
    : code === 'ha' || code === 'yo' || code === 'ig'
      ? '<path fill="#138a43" d="M0 0h8v16H0zM16 0h8v16h-8z"/><path fill="#fff" d="M8 0h8v16H8z"/>'
      : code === 'es'
        ? '<path fill="#aa151b" d="M0 0h24v16H0z"/><path fill="#f1bf00" d="M0 4h24v8H0z"/>'
        : code === 'zh-Hans'
          ? '<path fill="#de2910" d="M0 0h24v16H0z"/><path fill="#ffde00" d="M4 2l.8 2.2 2.3.1-1.8 1.4.7 2.2L4 6.6l-2 1.3.7-2.2L1 4.3l2.2-.1z"/>'
          : '<path fill="#ff9933" d="M0 0h24v5.3H0z"/><path fill="#fff" d="M0 5.3h24v5.4H0z"/><path fill="#138808" d="M0 10.7h24V16H0z"/><circle cx="12" cy="8" r="2" fill="none" stroke="#000080" stroke-width=".7"/>';
  return `<svg class="lang-flag" viewBox="0 0 24 16" aria-hidden="true">${flag}</svg>`;
}

function languageRows(): string {
  const current = savedLocale();
  const option = (code: Locale): string => {
    const language = LANGUAGES.find((x) => x.code === code);
    if (!language) return '';
    const ready = isLocaleReady(code), selected = code === current;
    const description = COMING_SOON.has(code) ? t('comingSoon') : t('translationPreparing');
    return `<button class="lang-option ${ready ? '' : 'is-disabled'} ${selected ? 'is-selected' : ''}" type="button" data-a="lang-choose" data-lang="${esc(code)}" ${ready ? '' : 'disabled'} aria-label="${esc(language.name + (ready ? '' : `, ${description}`))}" aria-pressed="${selected}"><span class="lang-name">${esc(language.name)}</span>${countryIcon(code)}</button>`;
  };
  const priority = PICKER_ORDER.filter((code) => !COMING_SOON.has(code)).map(option).join('');
  const comingSoon = PICKER_ORDER.filter((code) => COMING_SOON.has(code)).map(option).join('');
  return `${priority}<div class="lang-group"><span class="tag">Coming soon</span></div>${comingSoon}`;
}

function closeLanguageModal(chooseEnglishIfUnset = false): void {
  if (chooseEnglishIfUnset && !S.lang) {
    S.lang = 'en';
    save();
    applySavedLanguage();
  }
  document.getElementById('lang-modal')?.remove();
  document.removeEventListener('keydown', onKey, true);
  opener?.focus({ preventScroll: true });
  opener = null;
  firstRun = false;
}

function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape') {
    e.stopImmediatePropagation();
    e.preventDefault();
    closeLanguageModal(firstRun);
    return;
  }
  if (e.key !== 'Tab') return;
  const items = [...document.querySelectorAll<HTMLElement>('#lang-modal input:not([disabled]), #lang-modal button:not([disabled])')];
  if (!items.length) return;
  const first = items[0] as HTMLElement, last = items[items.length - 1] as HTMLElement;
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

export function openLanguageModal(isFirstRun = false, returnFocus?: HTMLElement): void {
  if (document.getElementById('lang-modal')) return;
  firstRun = isFirstRun;
  opener = returnFocus ?? document.activeElement as HTMLElement | null;
  const layer = document.createElement('div');
  layer.id = 'lang-modal';
  layer.className = 'lang-scrim';
  layer.setAttribute('role', 'presentation');
  layer.innerHTML = `<section class="lang-dialog" role="dialog" aria-modal="true" aria-labelledby="lang-title"><header class="lang-head"><h2 id="lang-title">Choose your language</h2><button class="ib" type="button" data-a="lang-close" aria-label="Close language chooser">${I('x')}</button></header><div class="lang-list" id="lang-list">${languageRows()}</div></section>`;
  document.body.appendChild(layer);
  localizeRenderedUi(layer);
  layer.addEventListener('click', (e) => { if (e.target === layer) closeLanguageModal(firstRun); });
  document.addEventListener('keydown', onKey, true);
  layer.querySelector<HTMLElement>('#lang-list button:not([disabled])')?.focus({ preventScroll: true });
}

export function openFirstRunLanguageModal(): void {
  if (!S.lang && !document.getElementById('lang-modal')) openLanguageModal(true);
}

defineAction('language-open', () => openLanguageModal(false));
defineAction('lang-close', () => closeLanguageModal(firstRun));
defineAction('lang-choose', (el) => {
  const code = normalizeLocale(el.dataset.lang);
  if (!isLocaleReady(code)) { toast('This translation pack is not ready yet'); return; }
  S.lang = code;
  save();
  applySavedLanguage();
  closeLanguageModal(false);
  render();
});
