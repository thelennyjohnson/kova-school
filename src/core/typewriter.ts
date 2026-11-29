/**
 * Rotating placeholder for the KOVA AI message box: types a phrase in letter by letter, holds it,
 * fades it out, then types the next one. Phrases are written in the learner's own voice.
 * Reduced motion: no typing, the phrase simply fades between swaps.
 */
export const PHRASES: readonly string[] = [
  'Help me practice for my coming test',
  'Help me practice my worst topics',
  'Why did I get that answer wrong?',
  'Explain this working to me step by step',
  'Quiz me on fractions',
  'Give me a harder question on decimals',
  'Check my working for this equation',
  'I do not understand ratios. Can you explain?',
];

export const TYPE_MS = 45;
export const HOLD_MS = 1800;
export const FADE_MS = 500;
export const GAP_MS = 250;

/** The text shown after `n` typed characters. */
export const typed = (phrase: string, n: number): string => phrase.slice(0, Math.max(0, Math.min(n, phrase.length)));

let next = 0;
/** Which phrase comes next (kept across redraws so the cycle continues). */
export const takePhrase = (list: readonly string[] = PHRASES): string => list[next++ % list.length] as string;

/** Start the animation on `el`. Returns a stop function. Stops by itself when the element leaves the page. */
export function runPlaceholder(el: HTMLInputElement, reduce: boolean, list: readonly string[] = PHRASES): () => void {
  let timer = 0, dead = false;
  const later = (fn: () => void, ms: number): void => { timer = window.setTimeout(() => { if (!dead && el.isConnected) fn(); }, ms); };
  const fadeThen = (fn: () => void): void => {
    el.classList.add('phf');
    later(() => { el.placeholder = ''; el.classList.remove('phf'); later(fn, GAP_MS); }, FADE_MS);
  };
  const cycle = (): void => {
    const phrase = takePhrase(list);
    if (reduce) { el.placeholder = phrase; later(() => fadeThen(cycle), HOLD_MS * 2); return; }
    let n = 0;
    const step = (): void => {
      n++;
      el.placeholder = typed(phrase, n);
      if (n < phrase.length) later(step, TYPE_MS);
      else later(() => fadeThen(cycle), HOLD_MS);
    };
    step();
  };
  cycle();
  return () => { dead = true; window.clearTimeout(timer); };
}
