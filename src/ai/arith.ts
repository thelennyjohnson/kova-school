/**
 * Safe arithmetic evaluator (no eval, no Function). Used to RECOMPUTE answers of AI-generated
 * maths so the model never decides whether an answer is right.
 * Grammar: expr = term (("+"|"-") term)* ; term = unary (("*"|"/") unary)* ; unary = "-" unary | atom ;
 * atom = number ["%"] | "(" expr ")". Accepts × ÷ − as aliases. Returns null on anything else.
 */
export function evaluate(src: string): number | null {
  const s = src.replace(/×/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/\s+/g, '');
  if (!s || s.length > 120 || /[^0-9.+\-*/()%]/.test(s)) return null;
  let i = 0, depth = 0;
  const peek = (): string => s[i] ?? '';
  const fail = Symbol('fail');
  const num = (): number => {
    const m = /^\d+(?:\.\d+)?|^\.\d+/.exec(s.slice(i));
    if (!m) throw fail;
    i += m[0].length;
    let v = parseFloat(m[0]);
    while (peek() === '%') { i++; v /= 100; }
    return v;
  };
  const atom = (): number => {
    if (peek() === '(') {
      if (++depth > 8) throw fail;
      i++;
      const v = expr();
      if (peek() !== ')') throw fail;
      i++; depth--;
      return v;
    }
    return num();
  };
  const unary = (): number => { if (peek() === '-') { i++; return -unary(); } return atom(); };
  const term = (): number => {
    let v = unary();
    while (peek() === '*' || peek() === '/') {
      const op = s[i++];
      const r = unary();
      if (op === '/') { if (r === 0) throw fail; v /= r; } else v *= r;
    }
    return v;
  };
  const expr = (): number => {
    let v = term();
    while (peek() === '+' || peek() === '-') { const op = s[i++]; const r = term(); v = op === '+' ? v + r : v - r; }
    return v;
  };
  try {
    const v = expr();
    return i === s.length && Number.isFinite(v) ? v : null;
  } catch (e) {
    if (e === fail) return null;
    throw e;
  }
}

/**
 * Numeric value of an answer string: "1,250", "7/8", "1 1/2", "12%", "₦500", "20 m/s" (leading number only).
 * Returns null when the text does not start with a number.
 */
export function parseValue(raw: string): number | null {
  const t = raw.replace(/[₦$£€]/g, '').replace(/[−–]/g, '-').replace(/(\d),(?=\d{3}\b)/g, '$1').trim();
  const mixed = /^(-?\d+)\s+(\d+)\/(\d+)(?!\d)/.exec(t);
  if (mixed) { const d = Number(mixed[3]); if (!d) return null; const w = Number(mixed[1]); return w + Math.sign(w || 1) * Number(mixed[2]) / d; }
  const frac = /^(-?\d+)\s*\/\s*(\d+)(?!\d)/.exec(t);
  if (frac) { const d = Number(frac[2]); return d ? Number(frac[1]) / d : null; }
  const dec = /^-?(?:\d+\.?\d*|\.\d+)/.exec(t);
  return dec ? parseFloat(dec[0]) : null;
}

export const sameValue = (a: number, b: number): boolean => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
