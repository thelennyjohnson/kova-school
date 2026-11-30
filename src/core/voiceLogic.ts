import type { Route } from './state';

/** Pure voice-command & quiz-answer parser so it can be unit-tested in Node without browser speech APIs. */
export type VoiceIntent =
  | { type: 'off' }
  | { type: 'nav'; route: Route }
  | { type: 'hint' }
  | { type: 'explain' }
  | { type: 'next' }
  | { type: 'repeat' }
  | { type: 'option'; index: number }
  | { type: 'answer'; text: string }
  | { type: 'chat'; text: string };

const SMALL_NUMS: Record<string, number> = {
  zero: 0, oh: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};

/** Normalize spoken text for matching ("ten" -> "10", "twenty four" -> "24", strip punctuation). */
export function normalizeSpoken(raw: string): string {
  const s = raw.toLowerCase().replace(/[^a-z0-9./+\-\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  const words = s.split(' ');
  // Convert simple spoken integers like "ten" or "twenty four" -> "24"
  if (words.length === 1 && words[0] && words[0] in SMALL_NUMS) return String(SMALL_NUMS[words[0]]);
  if (words.length === 2 && words[0] && words[1] && words[0] in SMALL_NUMS && words[1] in SMALL_NUMS) {
    const a = SMALL_NUMS[words[0]] as number, b = SMALL_NUMS[words[1]] as number;
    if (a >= 20 && b < 10) return String(a + b);
  }
  return s;
}

const LETTERS: Record<string, number> = { a: 0, b: 1, bee: 1, c: 2, see: 2, sea: 2, d: 3, dee: 3 };

/** Match a spoken transcript against MCQ options (letter A–D or option value). Returns -1 if no match. */
export function matchQuizOption(raw: string, options: readonly string[]): number {
  const clean = normalizeSpoken(raw);
  if (!clean) return -1;
  const optLetter = clean.match(/^(?:option|choice|letter|answer)?\s*([a-d]|bee|see|sea|dee)$/);
  if (optLetter) {
    const idx = LETTERS[optLetter[1] as string] ?? -1;
    // Allow bare single-letter a/b/c/d or explicit "option <letter>"
    if (idx >= 0 && idx < options.length && (optLetter[0] !== optLetter[1] || optLetter[1]!.length === 1)) return idx;
  }
  const exact = options.findIndex((o) => normalizeSpoken(o) === clean);
  if (exact >= 0) return exact;
  // Also strip units/spaces for numeric answers like "10" matching "10 N" when unique
  const num = clean.match(/^-?\d+(?:\.\d+)?$/)?.[0];
  if (num) {
    const hits = options.reduce<number[]>((acc, o, i) => (normalizeSpoken(o).split(' ')[0] === num ? [...acc, i] : acc), []);
    if (hits.length === 1) return hits[0] as number;
  }
  return -1;
}

export interface VoiceContext {
  quizOpen: boolean;
  checked: boolean;
  hasOptions: boolean;
  options: readonly string[];
  route: Route;
}

/** Decide what a spoken phrase means in the current screen state. */
export function parseVoiceCommand(raw: string, ctx: VoiceContext): VoiceIntent | null {
  const s = raw.toLowerCase().replace(/[^\w\s./+-]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!s) return null;

  if (/^(stop listening|voice off|mute mic|mic off|turn off mic|stop voice)$/.test(s)) return { type: 'off' };

  if (/\b(go to |open )?(menu|home)\b/.test(s) && s.split(' ').length <= 4) return { type: 'nav', route: 'menu' };
  if (/\b(go to |open )?(tracks?|lessons?)\b/.test(s) && s.split(' ').length <= 4) return { type: 'nav', route: 'tracks' };
  if (/\b(go to |open )?(tutor|kova ai|chat)\b/.test(s) && s.split(' ').length <= 4) return { type: 'nav', route: 'tutor' };
  if (/\b(go to |open )?(report|report card|progress)\b/.test(s) && s.split(' ').length <= 4) return { type: 'nav', route: 'report' };
  if (/\b(go to |open |play )?(millionaire|game)\b/.test(s) && s.split(' ').length <= 4) return { type: 'nav', route: 'game' };

  if (ctx.quizOpen) {
    if (/^(repeat|read again|say again)$/.test(s)) return { type: 'repeat' };
    if (!ctx.checked) {
      if (/^(hint|clue|help)$/.test(s)) return { type: 'hint' };
      if (ctx.hasOptions) {
        const idx = matchQuizOption(s, ctx.options);
        if (idx >= 0) return { type: 'option', index: idx };
      } else {
        const norm = normalizeSpoken(s);
        if (norm) return { type: 'answer', text: norm };
      }
      return null;
    }
    if (/^(next|continue|proceed|finish|done)$/.test(s)) return { type: 'next' };
    if (/^(explain|why|explain more)$/.test(s)) return { type: 'explain' };
    return null;
  }

  if (ctx.route === 'tutor') return { type: 'chat', text: raw.trim() };
  return null;
}
