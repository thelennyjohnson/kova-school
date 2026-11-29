import { esc } from './dom';

/**
 * Maths notation without a dependency (works offline, nothing to download).
 *
 * `rich(text)` is a drop-in replacement for `esc(text)`: it escapes everything first, then adds
 * notation. It never passes learner or model text through as HTML.
 *
 * 1. Plain text is tidied automatically:  2/3  1 1/6  x/2  (a+b)/c  2^4  a^(m+n)  √49  √3/2  sqrt(16)
 *    Units such as m/s, km/h and kg/m³, dates (12/05/2026) and years (2025/26) are left alone.
 * 2. `$...$` (inline) and `$$...$$` (boxed, on its own line) take a small LaTeX subset:
 *    \frac{a}{b}  x^{2}  x_{1}  \sqrt{x}  \sqrt[3]{x}  \pi \theta \times \div \le \ge \ne \approx \infty
 *    \sin \cos \tan \log \ln  \vec{F}  \bar{x}  \text{words}  \left( \right)
 *    Anything outside this subset (matrices, aligned equations, big integrals) is shown as plain
 *    text. For that, a later chunk can load KaTeX on demand (needs `npm ci`; see AI_HANDOFF).
 */

const GREEK: Record<string, string> = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ',
  kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', varphi: 'φ',
  chi: 'χ', psi: 'ψ', omega: 'ω', Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ',
  Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
};
const SYM: Record<string, string> = {
  times: '×', div: '÷', cdot: '·', pm: '±', mp: '∓', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠',
  approx: '≈', equiv: '≡', infty: '∞', degree: '°', circ: '°', to: '→', rightarrow: '→', leftarrow: '←',
  leftrightarrow: '↔', Rightarrow: '⇒', Leftrightarrow: '⇔', sum: '∑', int: '∫', prod: '∏', partial: '∂',
  nabla: '∇', propto: '∝', angle: '∠', therefore: '∴', ldots: '…', cdots: '⋯', perp: '⊥', parallel: '∥',
  in: '∈', subset: '⊂', cup: '∪', cap: '∩', percent: '%',
};
const FN = new Set(['sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'sinh', 'cosh', 'tanh', 'log', 'ln', 'lim', 'exp', 'min', 'max']);

const speakFrac = (a: string, b: string): string => `${a} over ${b}`;

const fracHtml = (n: string, d: string, label: string, whole = ''): string =>
  `${whole}<span class="mf" role="math" aria-label="${label}"><span class="mn" aria-hidden="true">${n}</span><span class="md" aria-hidden="true">${d}</span></span>`;

const rootHtml = (body: string, index = ''): string =>
  `<span class="mr" role="math" aria-label="square root">${index ? `<sup class="mu">${index}</sup>` : ''}<span class="mq" aria-hidden="true"></span><span class="mo">${body}</span></span>`;

/* ---------- 1. Plain text (input is ALREADY escaped) ---------- */

const NUM = String.raw`\([^()]+\)|√\d+|√[a-z]\b|\d{1,3}[a-z]?|[a-z]`;
const PLAIN = new RegExp(
  [
    // fraction, optionally with a whole number in front (mixed number: "1 2/3")
    String.raw`(?<![\w.\/)\]²³])(?:(?<w>\d{1,3}) (?=\d{1,3}\/\d))?(?<n>${NUM})\/(?<d>${NUM})(?![\w\/²³])`,
    // power: 2^4, x^2, a^(m+n), 10^-3
    String.raw`(?<=[\w)])\^(?<p>\([^()]+\)|-?\d+|[a-zA-Z])`,
    // root: √49, √x, √(a+b), sqrt(16)
    String.raw`(?:√(?<r>\d+|[a-z]\b|\([^()]+\))|sqrt\((?<s>[^()]+)\))`,
  ].join('|'),
  'g',
);

const unparen = (t: string): string => (t.startsWith('(') && t.endsWith(')') ? t.slice(1, -1) : t);
const say = (t: string): string => unparen(t).replace(/√/g, 'square root of ');

function plain(e: string, allowFrac: boolean): string {
  return e.replace(PLAIN, (m: string, ...args: unknown[]) => {
    const g = args[args.length - 1] as Record<string, string | undefined>;
    if (g.n !== undefined && g.d !== undefined) {
      if (!allowFrac) return m;
      if (/^[a-z]$/.test(g.n) && /^[a-z]$/.test(g.d)) return m; // m/s, a/b: units or prose, not a fraction
      const lab = (g.w ? `${g.w} and ` : '') + speakFrac(say(g.n), say(g.d));
      return fracHtml(plain(unparen(g.n), false), plain(unparen(g.d), false), lab, g.w);
    }
    if (g.p !== undefined) return `<sup class="mu">${unparen(g.p)}</sup>`;
    const body = g.r ?? g.s;
    return body !== undefined ? rootHtml(unparen(body)) : m;
  });
}

/* ---------- 2. LaTeX subset ($...$) ---------- */

function latex(src: string): string {
  let i = 0;
  let depth = 0;
  const atom = (c: string): string => (/[a-zA-Z]/.test(c) ? `<i>${c}</i>` : c === '-' ? '−' : esc(c));

  const arg = (): string => {
    while (src[i] === ' ') i++;
    const c = src[i];
    if (c === undefined) return '';
    if (c === '{') { i++; const r = seq('}'); if (src[i] === '}') i++; return r; }
    if (c === '\\') { i++; return cmd(); }
    const num = /^\d+(?:\.\d+)?/.exec(src.slice(i));
    if (num) { i += num[0].length; return num[0]; }
    i++;
    return atom(c);
  };

  const script = (): string => {
    const sg = src[i] === '-' || src[i] === '+' ? (src[i++] === '-' ? '−' : '+') : '';
    return sg + arg();
  };

  const rawBraced = (): string => {
    while (src[i] === ' ') i++;
    if (src[i] !== '{') return '';
    const j = src.indexOf('}', i);
    const t = src.slice(i + 1, j < 0 ? src.length : j);
    i = j < 0 ? src.length : j + 1;
    return esc(t);
  };

  const cmd = (): string => {
    const m = /^[a-zA-Z]+/.exec(src.slice(i));
    if (!m) {
      const c = src[i];
      if (c === undefined) return '';
      i++;
      return c === ',' || c === ';' || c === ':' || c === '!' || c === ' ' ? '\u2009' : c === '\\' ? ' ' : esc(c);
    }
    const name = m[0];
    i += name.length;
    if (name === 'frac' || name === 'dfrac' || name === 'tfrac') {
      const a = arg();
      const b = arg();
      return fracHtml(a, b, '');
    }
    if (name === 'sqrt') {
      let idx = '';
      while (src[i] === ' ') i++;
      if (src[i] === '[') { const j = src.indexOf(']', i); if (j > 0) { idx = esc(src.slice(i + 1, j)); i = j + 1; } }
      return rootHtml(arg(), idx);
    }
    if (name === 'text' || name === 'mathrm' || name === 'textrm') return rawBraced();
    if (name === 'mathbf' || name === 'textbf') return `<b>${rawBraced()}</b>`;
    if (name === 'vec') return `<span class="mv">${arg()}</span>`;
    if (name === 'bar' || name === 'overline') return `<span class="mo">${arg()}</span>`;
    if (name === 'left' || name === 'right' || name === 'big' || name === 'Big') return '';
    if (name === 'quad' || name === 'qquad') return '\u2003';
    if (GREEK[name]) return GREEK[name] as string;
    if (SYM[name]) return SYM[name] as string;
    if (FN.has(name)) return `<span class="mfn">${name}</span>`;
    return esc('\\' + name);
  };

  const seq = (stop: string | null): string => {
    if (++depth > 24) { depth--; i = src.length; return ''; }
    let out = '';
    while (i < src.length) {
      const c = src[i] as string;
      if (stop !== null && c === stop) break;
      i++;
      if (c === '{') { out += seq('}'); if (src[i] === '}') i++; }
      else if (c === '}') { /* stray brace: ignore */ }
      else if (c === '\\') out += cmd();
      else if (c === '^') out += `<sup class="mu">${script()}</sup>`;
      else if (c === '_') out += `<sub class="mu">${script()}</sub>`;
      else out += atom(c);
    }
    depth--;
    return out;
  };

  return seq(null);
}

function speakLatex(src: string): string {
  return esc(
    src
      .replace(/\\d?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '$1 over $2')
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, 'square root of $1')
      .replace(/\^\{?([^{}\s]+)\}?/g, ' to the power $1')
      .replace(/_\{?([^{}\s]+)\}?/g, ' sub $1')
      .replace(/\\([a-zA-Z]+)/g, ' $1 ')
      .replace(/[{}]/g, '')
      .replace(/\s+/g, ' ')
      .trim(),
  );
}

/* ---------- public ---------- */

const MATH = /\$\$([\s\S]+?)\$\$|\$(?=\S)([^$\n]*?\S)\$(?!\d)/g;
const HAS_NOTATION = /[/^√$]|sqrt\(/;

/** Safe replacement for `esc()`: escapes the text, then draws fractions, powers, roots and `$...$` maths. */
export function rich(raw: unknown): string {
  const s = String(raw);
  if (!HAS_NOTATION.test(s)) return esc(s);
  if (!s.includes('$')) return plain(esc(s), true);
  let out = '';
  let last = 0;
  for (const m of s.matchAll(MATH)) {
    const at = m.index ?? 0;
    out += plain(esc(s.slice(last, at)), true);
    const block = m[1] !== undefined;
    const src = (m[1] ?? m[2] ?? '').trim();
    const html = src.length > 2000 ? esc(src) : latex(src);
    out += `<span class="${block ? 'mbox' : 'mx'}" role="math" aria-label="${speakLatex(src)}"><span aria-hidden="true">${html}</span></span>`;
    last = at + m[0].length;
  }
  return out + plain(esc(s.slice(last)), true);
}

/**
 * Size class for a question: short questions keep the normal size, sentences get smaller so they
 * do not fill the screen. Length is measured on the visible text (maths markup removed).
 * Use as `data-len="${qLen(text)}"`; the CSS is in kova.css.
 */
export function qLen(raw: unknown): 's' | 'm' | 'l' {
  const n = String(raw).replace(/\$+|\\[a-zA-Z]+|[{}^_]/g, '').length;
  return n <= 55 ? 's' : n <= 110 ? 'm' : 'l';
}
