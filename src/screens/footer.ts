import { K } from '../core/dom';
import { KIND_LINE, quoteFor } from '../core/quotes';
import { esc } from '../core/dom';

/**
 * Footer for question screens: a calm line that fades into the day's quote and back, above the brand.
 * One shared timer flips every footer on screen, so re-rendering a screen never restarts the cycle.
 */
export const footer = (): string =>
  `<footer class="qfoot" aria-label="Encouragement"><p class="qmsg" data-show="line">${esc(KIND_LINE)}</p><div class="qbrand">${K('mk')}<span>kova <b>school</b></span></div></footer>`;

const FADE_MS = 500;
const EVERY_MS = 9000;

export function flip(now: Date = new Date()): void {
  for (const el of document.querySelectorAll<HTMLElement>('.qmsg')) {
    const toQuote = el.dataset.show !== 'quote';
    el.classList.add('out');
    window.setTimeout(() => {
      if (toQuote) {
        const q = quoteFor(now);
        el.textContent = `“${q.text}” — ${q.by}`;
      } else {
        el.textContent = KIND_LINE;
      }
      el.dataset.show = toQuote ? 'quote' : 'line';
      el.classList.remove('out');
    }, FADE_MS);
  }
}

let timer = 0;
export function startFooter(): void {
  if (timer) return;
  timer = window.setInterval(() => flip(), EVERY_MS);
}
