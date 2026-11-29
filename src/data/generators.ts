/**
 * Parametric question generators for Mathematics and Physics concepts. Every answer is COMPUTED by
 * code from the random numbers, so it is right by construction (no model, no hand-typed answers).
 * Difficulty 1 = easiest ... 3 = hardest within the concept.
 */
export type Rng = () => number;
export type Diff = 1 | 2 | 3;
export interface Raw { q: string; a: string; w: string[]; why: string }
export type Gen = (d: Diff, r: Rng) => Raw;

const ri = (r: Rng, a: number, b: number): number => a + Math.floor(r() * (b - a + 1));
const pk = <T>(r: Rng, a: readonly T[]): T => a[Math.floor(r() * a.length)] as T;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a: number, b: number): number => (a / gcd(a, b)) * b;
const fr = (n: number, d: number): string => { const g = gcd(n, d); const nn = n / g, dd = d / g; return dd === 1 ? `${nn}` : `${nn}/${dd}`; };
const n2 = (x: number): string => String(Math.round(x * 1e6) / 1e6);

const R = (q: string, a: string | number, w: Array<string | number>, why: string): Raw => ({ q, a: String(a), w: w.map(String), why });

/** Seeded generator for tests and reproducible runs. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const GENERATORS: Record<string, Gen[]> = {
  /* ---------------- Mathematics ---------------- */
  'm-number': [
    (d, r) => {
      const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => r() - 0.5).slice(0, d === 1 ? 4 : d === 2 ? 5 : 6);
      const k = ri(r, 1, digits.length - 1), dg = digits[digits.length - 1 - k] as number;
      const n = Number(digits.join('')), v = dg * 10 ** k;
      return R(`What is the value of the digit ${dg} in ${n.toLocaleString('en-US')}?`, v.toLocaleString('en-US'), [dg * 10 ** (k + 1), dg * 10 ** Math.max(0, k - 1), dg].map((x) => x.toLocaleString('en-US')), `The ${dg} is in the ${10 ** k}s place, so it is worth ${v.toLocaleString('en-US')}.`);
    },
    (d, r) => {
      const p = d === 1 ? 10 : d === 2 ? 100 : 1000, n = ri(r, p * 3, p * 90) + ri(r, 1, p - 1);
      const a = Math.round(n / p) * p;
      return R(`Round ${n.toLocaleString('en-US')} to the nearest ${p}.`, a.toLocaleString('en-US'), [a + p, a - p, Math.floor(n / p) * p === a ? Math.ceil(n / p) * p + p : Math.floor(n / p) * p].map((x) => x.toLocaleString('en-US')), `Look at the digit to the right of the ${p}s place: 5 or more rounds up, otherwise down.`);
    },
  ],
  'm-addsub': [
    (d, r) => {
      const hi = d === 1 ? 99 : d === 2 ? 999 : 9999, a = ri(r, hi / 10, hi), b = ri(r, hi / 10, hi);
      const add = r() < 0.5;
      const x = Math.max(a, b), y = Math.min(a, b), ans = add ? a + b : x - y;
      return R(add ? `What is ${a} + ${b}?` : `What is ${x} - ${y}?`, ans, [ans + 10, ans - 10, ans + (d > 1 ? 100 : 1), ans - 1], add ? 'Add column by column and carry when a column is 10 or more.' : 'Subtract column by column and borrow when the top digit is smaller.');
    },
  ],
  'm-multdiv': [
    (d, r) => {
      const a = d === 1 ? ri(r, 3, 12) : d === 2 ? ri(r, 12, 99) : ri(r, 12, 59), b = d === 1 ? ri(r, 3, 12) : d === 2 ? ri(r, 3, 9) : ri(r, 12, 39);
      const mul = r() < 0.6 || d === 3;
      return mul ? R(`What is ${a} × ${b}?`, a * b, [a * b + a, a * b - b, a * b + 10, (a + 1) * b], 'Multiply, then check by estimating.') : R(`What is ${a * b} ÷ ${b}?`, a, [a + 1, a - 1, b, a * 10], 'Division undoes multiplication.');
    },
  ],
  'm-factors': [
    (d, r) => {
      if (d === 1) { const n = pk(r, [12, 18, 20, 24, 30, 36]), f = pk(r, [2, 3, 4, 6]); const bad = [5, 7, 8, 9].filter((x) => n % x !== 0); return R(`Which of these is a factor of ${n}?`, n % f === 0 ? f : 2, bad.slice(0, 3), `${n} divides exactly by ${n % f === 0 ? f : 2}.`); }
      const a = pk(r, [12, 18, 24, 30, 36]), b = pk(r, [8, 20, 27, 42, 45]);
      if (d === 2) return R(`What is the highest common factor (HCF) of ${a} and ${b}?`, gcd(a, b), [gcd(a, b) * 2, gcd(a, b) + 1, a * b, 1].filter((x) => x !== gcd(a, b)), 'List the factors of both numbers and pick the biggest one they share.');
      return R(`What is the lowest common multiple (LCM) of ${a} and ${b}?`, lcm(a, b), [a * b, lcm(a, b) + a, Math.max(a, b), lcm(a, b) / 2].filter((x) => x !== lcm(a, b)), 'The LCM is the smallest number both numbers divide into.');
    },
  ],
  'm-order': [
    (d, r) => {
      const a = ri(r, 2, 9), b = ri(r, 2, 9), c = ri(r, 2, 9);
      if (d === 1) return R(`What is ${a} + ${b} × ${c}?`, a + b * c, [(a + b) * c, a + b + c, a * b + c], 'Multiply before you add.');
      if (d === 2) return R(`What is (${a} + ${b}) × ${c}?`, (a + b) * c, [a + b * c, a * b + c, a + b + c], 'Do the bracket first.');
      const e = ri(r, 2, 4); return R(`What is ${a * 4} ÷ 2 + ${e}² × ${b}?`, (a * 4) / 2 + e * e * b, [((a * 4) / 2 + e) ** 2 * b, (a * 4) / 2 + e * e + b, (a * 4) / (2 + e * e * b)].map(Math.round), 'Powers first, then multiplication and division, then addition.');
    },
  ],
  'm-integers': [
    (d, r) => {
      const a = ri(r, 2, 12), b = ri(r, 2, 12);
      if (d === 1) return R(`What is -${a} + ${a + b}?`, b, [-b, a + b + a, -(a + b)], 'Start at -' + a + ' on the number line and move right.');
      if (d === 2) return R(`What is ${a} - (-${b})?`, a + b, [a - b, -(a + b), b - a], 'Subtracting a negative is the same as adding.');
      return R(`What is (-${a}) × (-${b}) + (-${b})?`, a * b - b, [-a * b - b, a * b + b, -a * b + b], 'Two negatives multiply to a positive; then add -' + b + '.');
    },
  ],
  'm-fractions': [
    (d, r) => {
      if (d === 1) { const a = ri(r, 1, 4), b = a + ri(r, 1, 3), k = ri(r, 2, 5); return R(`${a}/${b} = ?/${b * k}`, a * k, [a * k + 1, a * k - 1, a + k], `Multiply top and bottom by ${k}.`); }
      if (d === 2) { const b1 = pk(r, [3, 4, 5, 6, 7]), a1 = ri(r, 1, b1 - 1), b2 = pk(r, [3, 4, 5, 6, 7].filter((x) => x !== b1)), a2 = ri(r, 1, b2 - 1); const big = a1 * b2 > a2 * b1 ? `${a1}/${b1}` : a1 * b2 < a2 * b1 ? `${a2}/${b2}` : 'They are equal'; return R(`Which is bigger: ${a1}/${b1} or ${a2}/${b2}?`, big, [`${a1}/${b1}`, `${a2}/${b2}`, 'They are equal'].filter((x) => x !== big).concat(['Cannot tell']), 'Give them the same denominator, or compare the decimals.'); }
      const g = pk(r, [2, 3, 4, 6]), a = pk(r, [1, 2, 3, 5]), b = a + pk(r, [1, 2, 4]); const gg = gcd(a, b); return R(`Simplify ${a * g}/${b * g} as far as possible.`, fr(a * g, b * g), [`${a * g}/${b * g}`, fr(a * g, b * g * 2), fr(a * g + 1, b * g)].filter((x) => x !== fr(a * g, b * g)), `Divide top and bottom by their highest common factor (${g * gg}).`);
    },
  ],
  'm-decimals': [
    (d, r) => {
      if (d === 1) { const a = ri(r, 11, 99) / 10, b = ri(r, 11, 99) / 10; if (a === b) return R('Which is bigger: 0.4 or 0.31?', '0.4', ['0.31', 'They are equal', 'Cannot tell'], '4 tenths is more than 3 tenths.'); return R(`Which is bigger: ${a} or ${b}?`, Math.max(a, b), [Math.min(a, b), 'They are equal', 'Cannot tell'], 'Compare the whole numbers first, then the tenths.'); }
      if (d === 2) { const a = ri(r, 12, 98) / 10, b = ri(r, 12, 98) / 100; const s = Math.round((a + b) * 100) / 100; return R(`What is ${a} + ${b}?`, n2(s), [n2(s + 0.1), n2(s - 0.1), n2(Math.round((a + b) * 10) / 10 + 1)], 'Line up the decimal points before adding.'); }
      const a = ri(r, 2, 9), b = ri(r, 2, 9); return R(`What is 0.${a} × 0.${b}?`, n2(a * b / 100), [n2(a * b / 10), n2(a * b / 1000), n2(a * b)], 'Multiply the digits, then count the decimal places (2 here).');
    },
  ],
  'm-fracops': [
    (d, r) => {
      if (d === 1) { const n = pk(r, [5, 6, 7, 8, 9]), a = ri(r, 1, 3), b = ri(r, 1, n - a - 1 > 0 ? n - a - 1 : 1); return R(`What is ${a}/${n} + ${b}/${n}?`, fr(a + b, n), [fr(a + b, n * 2), fr(a * b, n), fr(a + b + 1, n)].filter((x) => x !== fr(a + b, n)), 'Same denominator: add the tops and keep the bottom.'); }
      if (d === 2) { const p = pk(r, [2, 3, 4]), q = pk(r, [3, 5, 6].filter((x) => x !== p)); const s = p * 0 + (q + p); return R(`What is 1/${p} + 1/${q}?`, fr(q + p, p * q), [`2/${p + q}`, fr(q + p, p + q), fr(1, p * q)].filter((x) => x !== fr(q + p, p * q)), `Use denominator ${p * q}: ${q}/${p * q} + ${p}/${p * q} = ${s}/${p * q}.`); }
      const a = ri(r, 1, 4), b = ri(r, a + 1, 6), c = ri(r, 1, 4), e = ri(r, c + 1, 6); const ans = fr(a * c, b * e); return R(`What is ${a}/${b} × ${c}/${e}?`, ans, [fr(a + c, b + e), fr(a * e, b * c), fr(a * c, b + e)].filter((x) => x !== ans), 'Multiply the tops, multiply the bottoms, then simplify.');
    },
  ],
  'm-indices': [
    (d, r) => {
      if (d === 1) { const b = ri(r, 2, 5), e = ri(r, 2, 4); return R(`What is ${b}^${e}?`, b ** e, [b * e, b ** (e + 1), b ** (e - 1)], `${b} multiplied by itself ${e} times.`); }
      if (d === 2) { const s = pk(r, [4, 9, 16, 25, 36, 49, 64, 81, 100, 121]); return R(`What is the square root of ${s}?`, Math.sqrt(s), [Math.sqrt(s) + 1, s / 2, Math.sqrt(s) - 1], `${Math.sqrt(s)} × ${Math.sqrt(s)} = ${s}.`); }
      const a = ri(r, 2, 4), b = ri(r, 2, 3), c = ri(r, 2, 3); return R(`What is ${a}^${b} × ${a}^${c}?`, a ** (b + c), [a ** (b * c), (a * a) ** (b + c), a * (b + c)], `Add the powers when you multiply: ${a}^${b + c}.`);
    },
  ],
  'm-percent': [
    (d, r) => {
      if (d === 1) { const n = ri(r, 2, 40) * 10; return R(`What is 10% of ${n}?`, n / 10, [n / 100, n / 5, n * 10], '10% is one tenth.'); }
      if (d === 2) { const p = pk(r, [5, 15, 20, 25, 30, 40, 60]), n = ri(r, 2, 20) * 20; return R(`What is ${p}% of ${n}?`, (p * n) / 100, [(p * n) / 10, p + n, (p * n) / 1000].map(n2), `${p}% of ${n} = ${p}/100 × ${n}.`); }
      const p = pk(r, [10, 20, 25, 50]), n = ri(r, 2, 20) * 100; return R(`A shirt costs ₦${n}. The price goes up by ${p}%. What is the new price?`, `₦${n + (n * p) / 100}`, [`₦${n - (n * p) / 100}`, `₦${(n * p) / 100}`, `₦${n + p}`], `Increase = ${p}% of ${n} = ${(n * p) / 100}; add it to ${n}.`);
    },
  ],
  'm-ratio': [
    (d, r) => {
      if (d === 1) { const a = ri(r, 2, 6), b = ri(r, 2, 6), k = ri(r, 2, 5); const g = gcd(a * k, b * k); return R(`Simplify the ratio ${a * k}:${b * k}.`, `${(a * k) / g}:${(b * k) / g}`, [`${a * k}:${b * k}`, `${b}:${a}`, `${(a * k) / g + 1}:${(b * k) / g}`].filter((x) => x !== `${(a * k) / g}:${(b * k) / g}`), 'Divide both parts by their highest common factor.'); }
      if (d === 2) { const a = ri(r, 1, 4), b = ri(r, a + 1, 6), k = ri(r, 2, 9), t = (a + b) * k; return R(`Share ₦${t} in the ratio ${a}:${b}. What is the bigger share?`, `₦${b * k}`, [`₦${a * k}`, `₦${t / 2}`, `₦${t - k}`].filter((x) => x !== `₦${b * k}`), `Total parts = ${a + b}; one part = ${k}; the bigger share = ${b} × ${k}.`); }
      const n = ri(r, 2, 6), c = ri(r, 2, 9) * 10, m = n + ri(r, 2, 5); return R(`${n} pens cost ₦${n * c}. How much do ${m} pens cost?`, `₦${m * c}`, [`₦${n * c + m}`, `₦${(m * c) / 2}`, `₦${(m - n) * c}`], `One pen costs ₦${c}; ${m} pens cost ${m} × ${c}.`);
    },
  ],
  'g-angles': [
    (d, r) => {
      if (d === 1) { const a = ri(r, 3, 15) * 10; return R(`Two angles on a straight line are ${a}° and x°. What is x?`, 180 - a, [90 - a > 0 ? 90 - a : 360 - a, a, 360 - a - 10], 'Angles on a straight line add up to 180°.'); }
      if (d === 2) { const a = ri(r, 3, 8) * 10, b = ri(r, 3, 8) * 10; return R(`Two angles of a triangle are ${a}° and ${b}°. What is the third angle?`, 180 - a - b, [90 - a - b > 0 ? 90 - a - b : 360 - a - b, 180 - a, 360 - a - b], 'Angles in a triangle add up to 180°.'); }
      const a = ri(r, 3, 8) * 10; return R(`In an isosceles triangle the two equal angles are ${a}° each. What is the third angle?`, 180 - 2 * a, [180 - a, 2 * a, 90 - a], 'Add the equal angles, then subtract from 180°.');
    },
  ],
  'g-area': [
    (d, r) => {
      const l = ri(r, 4, 15), w = ri(r, 2, l - 1), b = ri(r, 2, 9) * 2, h = ri(r, 3, 12);
      if (d === 1) return r() < 0.5 ? R(`A rectangle is ${l} cm by ${w} cm. What is its area?`, `${l * w} cm²`, [`${2 * (l + w)} cm²`, `${l + w} cm²`, `${l * w * 2} cm²`], 'Area = length × width.') : R(`A rectangle is ${l} cm by ${w} cm. What is its perimeter?`, `${2 * (l + w)} cm`, [`${l * w} cm`, `${l + w} cm`, `${2 * l + w} cm`], 'Perimeter = 2 × (length + width).');
      if (d === 2) return R(`A triangle has base ${b} cm and height ${h} cm. What is its area?`, `${(b * h) / 2} cm²`, [`${b * h} cm²`, `${b + h} cm²`, `${(b * h) / 4} cm²`], 'Area of a triangle = ½ × base × height.');
      return R(`A square of side ${l} cm has a ${w} cm by ${w} cm square cut out. What area is left?`, `${l * l - w * w} cm²`, [`${l * l + w * w} cm²`, `${(l - w) * (l - w)} cm²`, `${l * l} cm²`], 'Subtract the cut-out area from the whole.');
    },
  ],
  's-data': [
    (d, r) => {
      const n = d === 1 ? 4 : 5, xs = Array.from({ length: n }, () => ri(r, 2, 20));
      const sum = xs.reduce((s, x) => s + x, 0), mean = sum / n;
      if (d === 1 && Number.isInteger(mean)) return R(`What is the mean of ${xs.join(', ')}?`, mean, [mean + 1, mean - 1, sum], 'Add them all, then divide by how many there are.');
      if (d <= 2) { const s = [...xs].sort((a, b) => a - b); const med = n % 2 ? s[(n - 1) / 2] as number : ((s[n / 2 - 1] as number) + (s[n / 2] as number)) / 2; return R(`What is the median of ${xs.join(', ')}?`, n2(med), [n2(mean), s[0] as number, s[n - 1] as number].map(String), 'Put the numbers in order and take the middle one (or the mean of the middle two).'); }
      const k = ri(r, 4, 9), t = ri(r, 3, 4) * 5, last = t * 5 - 4 * k; return R(`The mean of 5 numbers is ${t}. Four of them are ${k}, ${k}, ${k} and ${k}. What is the fifth?`, last, [t, last + k, last - k], `Total = 5 × ${t} = ${t * 5}; subtract the four you know.`);
    },
  ],
  'a-expr': [
    (d, r) => {
      const a = ri(r, 2, 9), b = ri(r, 1, 9), x = ri(r, 2, 6);
      if (d === 1) return R(`If x = ${x}, what is ${a}x + ${b}?`, a * x + b, [a + x + b, a * (x + b), a * x - b], `Replace x with ${x}: ${a} × ${x} + ${b}.`);
      if (d === 2) { const c = ri(r, 1, a - 1 || 1), e = ri(r, 1, 6); return R(`Simplify ${a === 1 ? '' : a}x + ${b} - ${c === 1 ? '' : c}x + ${e}.`, `${a - c === 1 ? '' : a - c}x + ${b + e}`, [`${a + c}x + ${b + e}`, `${a - c === 1 ? '' : a - c}x + ${b - e}`, `${a - c + b + e}x`], 'Collect the x terms, then the numbers.'); }
      const y = ri(r, 2, 5); return R(`If x = ${x} and y = ${y}, what is ${a}x - ${b}y?`, a * x - b * y, [a * x + b * y, a * (x - b) * y, (a - b) * (x - y)], 'Substitute both values, then calculate.');
    },
  ],
  'a-lineq': [
    (d, r) => {
      const x = ri(r, 2, 12), a = ri(r, 2, 9), b = ri(r, 1, 15);
      if (d === 1) return R(`Solve x + ${b} = ${x + b}.`, `x = ${x}`, [`x = ${x + 2 * b}`, `x = ${b}`, `x = ${x + b + b}`], `Subtract ${b} from both sides.`);
      if (d === 2) return R(`Solve ${a}x + ${b} = ${a * x + b}.`, `x = ${x}`, [`x = ${a * x}`, `x = ${x + b}`, `x = ${x - 1}`], `Subtract ${b}, then divide by ${a}.`);
      const c = ri(r, 1, a - 1 || 1), e = ri(r, 1, 9); return R(`Solve ${a}x + ${b} = ${c}x + ${(a - c) * x + b}.`, `x = ${x}`, [`x = ${x + 1}`, `x = ${-x}`, `x = ${a - c}`], `Move the x terms to one side: ${a - c}x = ${(a - c) * x}.` + (e ? '' : ''));
    },
  ],
  'a-expand': [
    (d, r) => {
      const a = ri(r, 2, 6), b = ri(r, 1, 9), p = ri(r, 1, 7), q = ri(r, 1, 7);
      if (d === 1) return R(`Expand ${a}(x + ${b}).`, `${a}x + ${a * b}`, [`${a}x + ${b}`, `x + ${a * b}`, `${a + 1}x + ${a * b}`], `Multiply each term inside by ${a}.`);
      if (d === 2) return R(`Expand (x + ${p})(x + ${q}).`, `x² + ${p + q}x + ${p * q}`, [`x² + ${p * q}x + ${p + q}`, `x² + ${p + q}`, `x² + ${p + q}x + ${p + q}`], 'Multiply every term in the first bracket by every term in the second.');
      return R(`Factorise x² + ${p + q}x + ${p * q}.`, `(x + ${p})(x + ${q})`, [`(x + ${p * q})(x + 1)`, `(x - ${p})(x - ${q})`, `(x + ${p + q})(x + ${p * q})`].filter((x) => x !== `(x + ${p})(x + ${q})`), `Find two numbers that multiply to ${p * q} and add to ${p + q}.`);
    },
  ],
  'a-ineq': [
    (d, r) => {
      const x = ri(r, 2, 9), a = d === 1 ? 1 : ri(r, 2, 5), b = ri(r, 1, 9), t = a * x + b;
      if (d <= 2) return R(`Solve ${a === 1 ? '' : a}x + ${b} > ${t}.`, `x > ${x}`, [`x < ${x}`, `x > ${x + b}`, `x > ${t - b + a}`], `Subtract ${b}${a === 1 ? '' : ', then divide by ' + a}.`);
      return R(`Solve -${a}x < -${a * x}.`, `x > ${x}`, [`x < ${x}`, `x > -${x}`, `x < -${x}`], 'Dividing by a negative number flips the inequality sign.');
    },
  ],
  'a-simul': [
    (d, r) => {
      const x = ri(r, 3, 9), y = ri(r, 1, x - 1);
      if (d <= 2) return R(`x + y = ${x + y} and x - y = ${x - y}. What is x?`, x, [y, x + 1, x - 1], 'Add the two equations: 2x = ' + 2 * x + '.');
      const k = ri(r, 2, 3); return R(`${k}x + y = ${k * x + y} and x + y = ${x + y}. What is y?`, y, [x, y + 1, y - 1].filter((v) => v !== y), `Subtract the equations to find x = ${x}, then substitute.`);
    },
  ],
  'a-quad': [
    (d, r) => {
      const p = ri(r, 1, 6), q = ri(r, p + 1, 8);
      if (d === 1) return R(`Solve (x - ${p})(x - ${q}) = 0.`, `x = ${p} or x = ${q}`, [`x = -${p} or x = -${q}`, `x = ${p} or x = -${q}`, `x = ${p * q}`], 'A product is zero when one factor is zero.');
      if (d === 2) return R(`Solve x² - ${p + q}x + ${p * q} = 0.`, `x = ${p} or x = ${q}`, [`x = -${p} or x = -${q}`, `x = ${p + q}`, `x = ${p * q} or x = 1`], `Factorise to (x - ${p})(x - ${q}) = 0.`);
      return R(`Solve x² + ${q - p}x - ${p * q} = 0.`, `x = ${p} or x = -${q}`, [`x = -${p} or x = ${q}`, `x = ${p} or x = ${q}`, `x = -${p} or x = -${q}`], `Factorise to (x - ${p})(x + ${q}) = 0.`);
    },
  ],
  'a-seq': [
    (d, r) => {
      const a = ri(r, 1, 9), s = ri(r, 2, 7), t = [a, a + s, a + 2 * s, a + 3 * s];
      if (d === 1) return R(`What is the next number: ${t.join(', ')}, ...?`, a + 4 * s, [a + 4 * s + 1, a + 5 * s, a + 3 * s + s - 1], `The rule is add ${s}.`);
      if (d === 2) return R(`What is the 10th term of ${t.join(', ')}, ...?`, a + 9 * s, [a + 10 * s, a * 10, a + 9 * s + s], `Term n = ${a} + (n - 1) × ${s}.`);
      return R(`What is the nth term of ${t.join(', ')}, ...?`, (a - s === 0 ? `${s}n` : `${s}n + ${a - s}`), [`${s}n + ${a}`, `${a}n + ${s}`, `n + ${s}`], `The common difference is ${s}, so start with ${s}n and adjust.`);
    },
  ],
  'g-pyth': [
    (d, r) => {
      const [a, b, c] = pk(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [9, 12, 15]]) as number[];
      if (d === 1) return R(`A right-angled triangle has shorter sides ${a} and ${b}. What is the longest side?`, c, [a + b, c + 1, (a as number) * (b as number)], `c² = ${a}² + ${b}² = ${(a as number) ** 2 + (b as number) ** 2}.`);
      if (d === 2) return R(`The longest side of a right-angled triangle is ${c} and one side is ${a}. What is the other side?`, b, [(c as number) - (a as number), (c as number) + (a as number), (b as number) + 1], `b² = ${c}² - ${a}² = ${(b as number) ** 2}.`);
      return R(`A ladder ${c} m long leans on a wall. Its foot is ${a} m from the wall. How high up the wall does it reach?`, `${b} m`, [`${(c as number) - (a as number)} m`, `${(c as number) + (a as number)} m`, `${(b as number) + 2} m`], 'Use Pythagoras: height² = ladder² - distance².');
    },
  ],
  'g-circle': [
    (d, r) => {
      const rad = pk(r, [7, 14, 21, 28]);
      if (d === 1) return R(`Using π = 22/7, what is the circumference of a circle with radius ${rad} cm?`, `${(44 * rad) / 7} cm`, [`${(22 * rad * rad) / 7} cm`, `${(22 * rad) / 7} cm`, `${(44 * rad) / 7 + 7} cm`], 'Circumference = 2πr.');
      if (d === 2) return R(`Using π = 22/7, what is the area of a circle with radius ${rad} cm?`, `${(22 * rad * rad) / 7} cm²`, [`${(44 * rad) / 7} cm²`, `${(22 * rad) / 7} cm²`, `${(22 * rad * rad) / 7 * 2} cm²`], 'Area = πr².');
      return R(`A circle has circumference ${(44 * rad) / 7} cm. Using π = 22/7, what is its radius?`, `${rad} cm`, [`${2 * rad} cm`, `${rad / 2} cm`, `${(44 * rad) / 7 / 2} cm`].filter((x) => x !== `${rad} cm`), 'Radius = circumference ÷ (2π).');
    },
  ],
  'g-vol': [
    (d, r) => {
      const l = ri(r, 3, 9), w = ri(r, 2, 7), h = ri(r, 2, 8);
      if (d === 1) return R(`What is the volume of a cuboid ${l} cm by ${w} cm by ${h} cm?`, `${l * w * h} cm³`, [`${l * w + h} cm³`, `${2 * (l * w + w * h + l * h)} cm³`, `${l + w + h} cm³`], 'Volume = length × width × height.');
      if (d === 2) { const rad = pk(r, [7, 14]); return R(`Using π = 22/7, what is the volume of a cylinder with radius ${rad} cm and height ${h} cm?`, `${(22 * rad * rad * h) / 7} cm³`, [`${(44 * rad * h) / 7} cm³`, `${(22 * rad * rad) / 7} cm³`, `${(22 * rad * rad * h) / 7 + 22} cm³`], 'Volume = πr²h.'); }
      return R(`What is the total surface area of a cuboid ${l} cm by ${w} cm by ${h} cm?`, `${2 * (l * w + w * h + l * h)} cm²`, [`${l * w * h} cm²`, `${l * w + w * h + l * h} cm²`, `${2 * (l + w + h)} cm²`], 'Add the areas of all six faces: 2(lw + wh + lh).');
    },
  ],
  's-prob': [
    (d, r) => {
      const a = ri(r, 2, 6), b = ri(r, 2, 8), t = a + b;
      if (d === 1) return R(`A bag has ${a} red and ${b} blue balls. What is the probability of picking red?`, fr(a, t), [fr(b, t), fr(a, b), fr(a + 1, t)].filter((x) => x !== fr(a, t)), 'Probability = favourable ÷ total.');
      if (d === 2) return R(`A bag has ${a} red and ${b} blue balls. What is the probability of NOT picking red?`, fr(b, t), [fr(a, t), fr(b, a), fr(t - 1, t)].filter((x) => x !== fr(b, t)), 'P(not red) = 1 - P(red).');
      return R('A fair die is rolled. What is the probability of getting an even number or a number greater than 4?', '2/3', ['1/2', '1/3', '5/6'], 'Favourable: 2, 4, 5, 6 = 4 out of 6.');
    },
  ],
  'g-trig': [
    (d, r) => {
      const [a, b, c] = pk(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17]]) as number[];
      if (d === 1) return R(`In a right-angled triangle the sides are ${a}, ${b} and ${c} (longest). For the angle opposite the side ${a}, what is sin?`, `${a}/${c}`, [`${b}/${c}`, `${a}/${b}`, `${c}/${a}`], 'sin = opposite ÷ hypotenuse.');
      if (d === 2) return R(`Sides ${a}, ${b}, ${c} (longest). For the angle opposite the side ${a}, what is tan?`, `${a}/${b}`, [`${b}/${a}`, `${a}/${c}`, `${b}/${c}`], 'tan = opposite ÷ adjacent.');
      const h = pk(r, [10, 12, 20, 30]); return R(`A ladder ${h} m long makes an angle of 30° with the ground. How high up the wall does it reach? (sin 30° = 0.5)`, `${h / 2} m`, [`${h} m`, `${h * 2} m`, `${(h * 0.87).toFixed(1)} m`].filter((x) => x !== `${h / 2} m`), 'Height = hypotenuse × sin 30°.');
    },
  ],
  'a-graphs': [
    (d, r) => {
      const m = ri(r, 1, 5), c = ri(r, -4, 6), x1 = ri(r, 0, 3), x2 = x1 + ri(r, 1, 4);
      if (d === 1) return R(`What is the gradient of y = ${m}x ${c < 0 ? '- ' + -c : '+ ' + c}?`, m, [c, m + 1, -m], 'In y = mx + c, the gradient is m.');
      if (d === 2) return R(`A line passes through (${x1}, ${m * x1 + c}) and (${x2}, ${m * x2 + c}). What is its gradient?`, m, [m + 1, (x2 - x1), m * 2].filter((v) => v !== m), 'Gradient = change in y ÷ change in x.');
      return R(`What is the y-intercept of the line through (${x1}, ${m * x1 + c}) and (${x2}, ${m * x2 + c})?`, c, [m, c + m, -c].filter((v) => v !== c), 'Find the gradient first, then use y = mx + c with one point.');
    },
  ],
  'a-log': [
    (d, r) => {
      if (d === 1) { const n = ri(r, 1, 4); return R(`What is log₁₀ ${10 ** n}?`, n, [10 ** n, n + 1, n - 1], `10^${n} = ${10 ** n}.`); }
      if (d === 2) { const b = pk(r, [2, 3, 4]), e = ri(r, 2, 4), f = ri(r, 2, 4); return R(`Simplify ${b}^${e} × ${b}^${f}.`, `${b}^${e + f}`, [`${b}^${e * f}`, `${b * b}^${e + f}`, `${b}^${e - f}`], 'Add the powers when multiplying powers of the same base.'); }
      return R('What is log₁₀ 2 + log₁₀ 5?', 1, [7, 10, 0], 'log a + log b = log(ab) = log 10 = 1.');
    },
  ],
  'a-diff': [
    (d, r) => {
      const a = ri(r, 2, 7), n = ri(r, 2, 5), a2 = ri(r, 1, 6), x = ri(r, 1, 3);
      if (d === 1) return R(`Differentiate y = ${a}x^${n}.`, `${a * n}x^${n - 1}`, [`${a}x^${n - 1}`, `${a * n}x^${n}`, `${a * (n - 1)}x^${n - 1}`], 'Multiply by the power, then reduce the power by 1.');
      if (d === 2) return R(`Differentiate y = ${a}x^${n} + ${a2}x.`, `${a * n}x^${n - 1} + ${a2}`, [`${a * n}x^${n - 1} + ${a2}x`, `${a}x^${n - 1} + ${a2}`, `${a * n}x^${n - 1}`], 'Differentiate each term separately.');
      return R(`What is the gradient of y = ${a}x² at x = ${x}?`, 2 * a * x, [a * x * x, a * x, 2 * a], `dy/dx = ${2 * a}x, so at x = ${x} it is ${2 * a * x}.`);
    },
  ],
  'a-int': [
    (d, r) => {
      const a = ri(r, 1, 5), n = ri(r, 1, 4);
      if (d === 1) return R(`Integrate ${a * (n + 1)}x^${n} with respect to x.`, `${a}x^${n + 1} + c`, [`${a * (n + 1)}x^${n + 1} + c`, `${a}x^${n} + c`, `${a * (n + 1) * n}x^${n - 1} + c`], 'Add 1 to the power, divide by the new power.');
      if (d === 2) return R(`Integrate ${2 * a}x + ${3}.`, `${a}x² + 3x + c`, [`${2 * a}x² + 3x + c`, `${a}x² + 3 + c`, `${2 * a}x + c`], 'Integrate each term.');
      const k = ri(r, 1, 3); return R(`What is the value of the definite integral of 2x from 0 to ${k}?`, k * k, [2 * k, k, 2 * k * k], '∫2x dx = x²; evaluate between 0 and ' + k + '.');
    },
  ],

  /* ---------------- Physics ---------------- */
  'p-units': [
    (d, r) => {
      if (d === 1) { const k = ri(r, 2, 9); return R(`How many metres are in ${k} km?`, `${k * 1000} m`, [`${k * 100} m`, `${k * 10} m`, `${k} m`], '1 km = 1,000 m.'); }
      if (d === 2) { const c = ri(r, 2, 9) * 10; return R(`Convert ${c} cm to metres.`, `${c / 100} m`, [`${c * 100} m`, `${c / 10} m`, `${c} m`], '1 m = 100 cm.'); }
      const v = pk(r, [36, 54, 72, 90, 108]); return R(`Convert ${v} km/h to m/s.`, `${v / 3.6} m/s`, [`${v * 3.6} m/s`, `${v / 6} m/s`, `${v} m/s`].filter((x) => x !== `${v / 3.6} m/s`), 'Divide km/h by 3.6 to get m/s.');
    },
  ],
  'p-motion': [
    (d, r) => {
      const t = ri(r, 2, 10), v = ri(r, 3, 20), s = v * t;
      if (d === 1) return R(`A car travels ${s} m in ${t} s. What is its speed?`, `${v} m/s`, [`${s * t} m/s`, `${s + t} m/s`, `${v + t} m/s`], 'Speed = distance ÷ time.');
      if (d === 2) return R(`A cyclist moves at ${v} m/s for ${t} s. How far does she go?`, `${s} m`, [`${v + t} m`, `${(v / t).toFixed(1)} m`, `${s * 2} m`], 'Distance = speed × time.');
      const u = ri(r, 0, 5), a = ri(r, 2, 6); return R(`A car's speed rises from ${u} m/s to ${u + a * t} m/s in ${t} s. What is its acceleration?`, `${a} m/s²`, [`${a * t} m/s²`, `${u + a * t} m/s²`, `${a + 1} m/s²`], 'Acceleration = change in velocity ÷ time.');
    },
  ],
  'p-uam': [
    (d, r) => {
      const u = d === 3 ? ri(r, 2, 8) : 0, a = ri(r, 2, 6), t = ri(r, 2, 8);
      if (d <= 2) return R(`A body starts from rest and accelerates at ${a} m/s² for ${t} s. What is its final velocity?`, `${a * t} m/s`, [`${a + t} m/s`, `${a * t * t} m/s`, `${(a * t) / 2} m/s`], 'v = u + at with u = 0.');
      return R(`A body moving at ${u} m/s accelerates at ${a} m/s² for ${t} s. How far does it travel?`, `${u * t + (a * t * t) / 2} m`, [`${u + a * t} m`, `${(a * t * t) / 2} m`, `${u * t + a * t * t} m`].filter((x) => x !== `${u * t + (a * t * t) / 2} m`), 's = ut + ½at².');
    },
  ],
  'p-forces': [
    (d, r) => {
      const m = ri(r, 2, 20), a = ri(r, 2, 9);
      if (d === 1) return R(`What force gives a ${m} kg mass an acceleration of ${a} m/s²?`, `${m * a} N`, [`${m + a} N`, `${m / a} N`, `${m * a * 10} N`], 'F = ma.');
      if (d === 2) return R(`A force of ${m * a} N acts on a ${m} kg mass. What is its acceleration?`, `${a} m/s²`, [`${m * a * m} m/s²`, `${m} m/s²`, `${a + 1} m/s²`], 'a = F ÷ m.');
      return R(`What is the weight of a ${m} kg object? (g = 10 N/kg)`, `${m * 10} N`, [`${m} N`, `${m / 10} N`, `${m * 9} N`], 'Weight = mass × g.');
    },
  ],
  'p-pressure': [
    (d, r) => {
      const a = pk(r, [0.5, 2, 4, 5]), f = ri(r, 2, 20) * 10;
      if (d === 1) return R(`A force of ${f} N acts on an area of ${a} m². What is the pressure?`, `${n2(f / a)} Pa`, [`${n2(f * a)} Pa`, `${n2(f / a / 10)} Pa`, `${n2(f + a)} Pa`], 'Pressure = force ÷ area.');
      if (d === 2) { const m = ri(r, 2, 9) * 100, v = ri(r, 2, 5); return R(`A block has mass ${m} kg and volume ${v} m³. What is its density?`, `${n2(m / v)} kg/m³`, [`${m * v} kg/m³`, `${n2(v / m)} kg/m³`, `${m - v} kg/m³`], 'Density = mass ÷ volume.'); }
      return R(`A pressure of ${f} Pa acts on an area of ${a} m². What is the force?`, `${n2(f * a)} N`, [`${n2(f / a)} N`, `${f + a} N`, `${n2(f * a * 10)} N`], 'Force = pressure × area.');
    },
  ],
  'p-work': [
    (d, r) => {
      const f = ri(r, 2, 20) * 5, s = ri(r, 2, 9), t = ri(r, 2, 5);
      if (d === 1) return R(`A force of ${f} N moves an object ${s} m. How much work is done?`, `${f * s} J`, [`${f + s} J`, `${f / s} J`, `${f * s * 2} J`], 'Work = force × distance.');
      if (d === 2) return R(`${f * s * t} J of work is done in ${t} s. What is the power?`, `${f * s} W`, [`${f * s * t * t} W`, `${f * s * t} W`, `${f * t} W`], 'Power = work ÷ time.');
      const m = ri(r, 2, 10), v = ri(r, 2, 8); return R(`What is the kinetic energy of a ${m} kg mass moving at ${v} m/s?`, `${(m * v * v) / 2} J`, [`${m * v * v} J`, `${m * v} J`, `${(m * v) / 2} J`], 'KE = ½mv².');
    },
  ],
  'p-heat': [
    (d, r) => {
      const t = ri(r, 1, 9) * 10 + 5;
      if (d === 1) return R(`Convert ${t} °C to kelvin.`, `${t + 273} K`, [`${t - 273} K`, `${t * 273} K`, `${t + 100} K`], 'K = °C + 273.');
      const m = ri(r, 1, 5), dt = ri(r, 2, 9) * 5;
      if (d === 2) return R(`How much heat warms ${m} kg of water by ${dt} °C? (c = 4,200 J/kg°C)`, `${m * 4200 * dt} J`, [`${m * 4200 + dt} J`, `${4200 * dt} J`, `${m * dt} J`], 'Q = mcΔT.');
      return R(`${m * 4200 * dt} J of heat is added to ${m} kg of water (c = 4,200 J/kg°C). What is the temperature rise?`, `${dt} °C`, [`${dt * m} °C`, `${m * 4200} °C`, `${dt + m} °C`], 'ΔT = Q ÷ (mc).');
    },
  ],
  'p-gas': [
    (d, r) => {
      const p1 = pk(r, [2, 3, 4, 6]), v1 = pk(r, [6, 8, 12]), v2 = pk(r, [2, 3, 4].filter((x) => (p1 * v1) % x === 0));
      if (d === 1) return R(`Convert 27 °C to kelvin for use in a gas law.`, '300 K', ['27 K', '246 K', '2,700 K'], 'K = °C + 273.');
      if (d === 2) return R(`A gas at ${p1} atm has a volume of ${v1} L. At constant temperature it is squeezed to ${v2} L. What is the new pressure?`, `${(p1 * v1) / v2} atm`, [`${p1 + v1 - v2} atm`, `${(p1 * v2) / v1} atm`, `${p1} atm`], "Boyle's law: P₁V₁ = P₂V₂.");
      return R('A gas of volume 3 L at 300 K is heated to 600 K at constant pressure. What is its new volume?', '6 L', ['1.5 L', '3 L', '9 L'], "Charles's law: V₁/T₁ = V₂/T₂ with temperatures in kelvin.");
    },
  ],
  'p-circuits': [
    (d, r) => {
      const i = ri(r, 1, 6), res = ri(r, 2, 10);
      if (d === 1) return R(`A ${res} Ω resistor carries ${i} A. What is the voltage across it?`, `${i * res} V`, [`${i + res} V`, `${res / i} V`, `${i * res * 2} V`], 'V = IR.');
      if (d === 2) return R(`${i * res} V is applied across a ${res} Ω resistor. What current flows?`, `${i} A`, [`${i * res * res} A`, `${res} A`, `${i + 1} A`], 'I = V ÷ R.');
      const a = ri(r, 2, 9), b = ri(r, 2, 9); return R(`Two resistors of ${a} Ω and ${b} Ω are in series. What is the total resistance?`, `${a + b} Ω`, [`${(a * b) / (a + b)} Ω`.replace(/(\.\d{2})\d+/, '$1'), `${a * b} Ω`, `${Math.abs(a - b)} Ω`], 'In series, resistances add.');
    },
  ],
  'p-epower': [
    (d, r) => {
      const v = pk(r, [12, 120, 220, 240]), i = ri(r, 1, 5), kw = ri(r, 1, 4), h = ri(r, 2, 6);
      if (d === 1) return R(`A device uses ${i} A at ${v} V. What is its power?`, `${v * i} W`, [`${v / i} W`, `${v + i} W`, `${v * i * 2} W`], 'P = IV.');
      if (d === 2) return R(`A ${kw} kW heater runs for ${h} hours. How much energy does it use?`, `${kw * h} kWh`, [`${kw + h} kWh`, `${h / kw} kWh`, `${kw * h * 1000} kWh`], 'Energy = power × time.');
      const c = ri(r, 3, 9) * 10; return R(`Electricity costs ₦${c} per kWh. A ${kw} kW heater runs for ${h} hours. What is the cost?`, `₦${kw * h * c}`, [`₦${kw * c}`, `₦${h * c}`, `₦${(kw + h) * c}`], 'Cost = kWh used × price per kWh.');
    },
  ],
  'p-waves': [
    (d, r) => {
      const f = pk(r, [2, 5, 10, 20, 50]), l = ri(r, 2, 8);
      if (d === 1) return R(`A wave has frequency ${f} Hz and wavelength ${l} m. What is its speed?`, `${f * l} m/s`, [`${f + l} m/s`, `${f / l} m/s`, `${f * l * 2} m/s`], 'v = fλ.');
      if (d === 2) return R(`A wave has a period of ${l} s. What is its frequency?`, `${n2(1 / l)} Hz`, [`${l} Hz`, `${n2(l * l)} Hz`, `${n2(2 / l)} Hz`], 'f = 1 ÷ T.');
      const t = ri(r, 2, 6); return R(`A sound echo returns after ${t} s. Sound travels at 340 m/s. How far is the wall?`, `${170 * t} m`, [`${340 * t} m`, `${340 / t} m`, `${170 + t} m`], 'The sound goes there and back, so distance = speed × time ÷ 2.');
    },
  ],
  'p-vectors': [
    (d, r) => {
      const [a, b, c] = pk(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13]]) as number[];
      if (d === 1) return R(`Two forces of ${a} N and ${(a as number) + 4} N act in opposite directions on an object. What is the resultant?`, '4 N', [`${(a as number) * 2 + 4} N`, `${a} N`, '0 N'], 'Subtract forces in opposite directions.');
      if (d === 2) return R(`Forces of ${a} N and ${b} N act at right angles. What is the size of the resultant?`, `${c} N`, [`${(a as number) + (b as number)} N`, `${(b as number) - (a as number)} N`, `${(c as number) + 1} N`], 'Use Pythagoras for perpendicular forces.');
      return R(`A body is in equilibrium under two forces. One is ${(a as number) * 5} N. What is the other?`, `${(a as number) * 5} N in the opposite direction`, [`${(a as number) * 5} N in the same direction`, '0 N', `${(a as number) * 10} N in the opposite direction`], 'In equilibrium the resultant is zero.');
    },
  ],
  'p-atomic': [
    (d, r) => {
      const n = pk(r, [80, 160, 320, 640]), k = ri(r, 1, 3);
      if (d === 1) return R('Which particles are found in the nucleus of an atom?', 'Protons and neutrons', ['Protons and electrons', 'Neutrons and electrons', 'Only electrons'], 'Electrons orbit outside the nucleus.');
      return R(`A sample has ${n} radioactive atoms. After ${k} half-life${k > 1 ? 's' : ''}, how many are left?`, n / 2 ** k, [n / 2 ** k * 2, n - k, n / k].filter((x) => x !== n / 2 ** k), 'Each half-life halves the number left.');
    },
  ],
};

export const hasGenerator = (conceptId: string): boolean => Boolean(GENERATORS[conceptId]?.length);

/** A raw generated question with 4 distinct options, shuffled. Returns null if it cannot be made valid. */
export function realise(raw: Raw, r: Rng): { options: string[] } | null {
  const bad = (x: string): boolean => /NaN|undefined|Infinity/.test(x);
  if (bad(raw.a) || bad(raw.q)) return null;
  const wrong: string[] = [];
  for (const w of raw.w) if (w !== raw.a && !wrong.includes(w) && !bad(w)) wrong.push(w);
  // Top up with near-miss values: vary the first number in the answer ("x = 3" -> "x = 4").
  const m = /^(.*?)(-?\d+(?:\.\d+)?)(.*)$/.exec(raw.a);
  for (let k = 1; wrong.length < 3 && m && k < 30; k++) {
    const cand = `${m[1] ?? ''}${n2(Number(m[2]) + (k % 2 ? Math.ceil(k / 2) : -Math.ceil(k / 2)))}${m[3] ?? ''}`;
    if (cand !== raw.a && !wrong.includes(cand)) wrong.push(cand);
  }
  if (wrong.length < 3) return null;
  return { options: [raw.a, ...wrong.slice(0, 3)].sort(() => r() - 0.5) };
}

/* ---------------- Chunk 7: more variety (still computed by code) ---------------- */
const SUB: Record<number, string> = { 2: '₂', 3: '₃', 4: '₄', 5: '₅', 10: '₁₀' };
const shuffle = <T>(r: Rng, a: readonly T[]): T[] => [...a].sort(() => r() - 0.5);
const TRIPLES: number[][] = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];

const MORE: Record<string, Gen[]> = {
  'm-factors': [
    (d, r) => {
      const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47], comp = [21, 27, 33, 39, 45, 49, 51, 55, 57, 63, 65, 69, 77, 85, 91];
      if (d === 1) { const p = pk(r, primes); return R('Which of these is a prime number?', p, shuffle(r, comp).slice(0, 3), 'A prime has exactly two factors: 1 and itself.'); }
      if (d === 2) { const ps = shuffle(r, [2, 3, 5, 7, 11, 13]).slice(0, 2).sort((x, y) => x - y) as [number, number]; const n = ps[0] * ps[1]; return R(`Write ${n} as a product of two prime numbers.`, `${ps[0]} × ${ps[1]}`, [`1 × ${n}`, `${ps[0]} × ${ps[1] + 2}`, `${ps[0] + 1} × ${ps[1]}`], 'Break the number into primes: each factor has only two factors.'); }
      const p = pk(r, [2, 3, 5]), q = pk(r, [3, 5, 7, 11].filter((x) => x !== p)); const n = p * p * q;
      return R(`Write ${n} as a product of prime factors.`, `${p}² × ${q}`, [`${p} × ${q}²`, `${p}² + ${q}`, `${p * q} × ${p * 2}`], `${p} × ${p} × ${q} = ${n}.`);
    },
    (d, r) => {
      const k = pk(r, [3, 4, 6, 7, 8, 9, 11, 12]);
      if (d === 1) { const m = k * ri(r, 3, 9); return R(`Which of these is a multiple of ${k}?`, m, [m + 1, m - 1, m + 2].filter((x) => x % k !== 0), `${m} = ${k} × ${m / k}.`); }
      if (d === 2) { const a = ri(r, 2, 6) * k, b = ri(r, 7, 12) * k; return R(`What is the highest common factor (HCF) of ${a} and ${b}?`, gcd(a, b), [gcd(a, b) * 2, a, 1, gcd(a, b) + 1], `Both numbers divide by ${gcd(a, b)} and nothing bigger.`); }
      const a = pk(r, [4, 6, 8, 9, 10, 12, 15]), b = pk(r, [5, 7, 14, 16, 18, 21]); return R(`What is the lowest common multiple (LCM) of ${a} and ${b}?`, lcm(a, b), [a * b === lcm(a, b) ? a + b : a * b, lcm(a, b) + a, lcm(a, b) * 2], 'Write the multiples of both; take the smallest they share.');
    },
  ],
  'm-fracops': [
    (d, r) => {
      if (d === 1) { const b = pk(r, [2, 3, 4, 5, 6, 8, 10]), a = ri(r, 1, b - 1), N = b * ri(r, 2, 9); return R(`What is ${a}/${b} of ${N}?`, (a * N) / b, [(N / b), a * N, (a * N) / b + b], `Divide ${N} by ${b}, then multiply by ${a}.`); }
      if (d === 2) { const p = pk(r, [2, 3, 4, 5]), q = p + pk(r, [1, 2, 3]), a = ri(r, 1, 2); return R(`What is ${a}/${p} - 1/${q}?`, fr(a * q - p, p * q), [fr(a - 1, p - q === 0 ? 1 : Math.abs(p - q)), fr(a * q + p, p * q), fr(a * q - p, p + q)], `Use denominator ${p * q}: ${a * q}/${p * q} - ${p}/${p * q}.`); }
      const a = ri(r, 1, 4), b = ri(r, a + 1, 7), c = ri(r, 1, 4), e = ri(r, c + 1, 7); return R(`What is ${a}/${b} ÷ ${c}/${e}?`, fr(a * e, b * c), [fr(a * c, b * e), fr(b * c, a * e), fr(a * e, b + c)], 'Flip the second fraction and multiply.');
    },
    (d, r) => {
      if (d === 1) { const b = pk(r, [2, 3, 4, 5]), k = ri(r, 2, 5), a = ri(r, 1, b - 1); return R(`${a}/${b} = ?/${b * k}`, a * k, [a + k, a, b * k], 'Multiply the top and bottom by the same number.'); }
      if (d === 2) { const b = pk(r, [3, 4, 5, 6, 8]), w = ri(r, 1, 4), a = ri(r, 1, b - 1); return R(`Write ${w} ${a}/${b} as an improper fraction.`, `${w * b + a}/${b}`, [`${w + a}/${b}`, `${w * a + b}/${b}`, `${w * b + a}/${w}`], 'Multiply the whole number by the denominator and add the numerator.'); }
      const b = pk(r, [2, 3, 4, 5]), a = ri(r, 1, 3), c = pk(r, [2, 3, 5, 6].filter((x) => x !== b)); return R(`What is ${a}/${b} + 1/${c} + 1/${b * c}?`, fr(a * c + b + 1, b * c), [fr(a + 2, b + c), fr(a * c + b, b * c), fr(a + 1 + 1, b * c)], `Use denominator ${b * c}.`);
    },
  ],
  'm-indices': [
    (d, r) => {
      if (d === 1) { const b = ri(r, 2, 12), c = ri(r, 2, 6); return r() < 0.5 ? R(`What is ${b}²?`, b * b, [b * 2, b + b + 1, b * b + b], `${b} × ${b}.`) : R(`What is ${c}³?`, c ** 3, [c * 3, c ** 2, c ** 3 + 1], 'Multiply the number by itself three times.'); }
      if (d === 2) { const b = ri(r, 2, 9); return pk(r, [0, 1, 2]) === 0 ? R(`What is the cube root of ${b ** 3}?`, b, [b + 1, b * 3, b ** 2], `${b} × ${b} × ${b} = ${b ** 3}.`) : R(`What is ${b}⁰?`, 1, [0, b, b * 0 + 10], 'Any number (not zero) to the power 0 is 1.'); }
      const a = ri(r, 2, 4), b = ri(r, 4, 6), c = ri(r, 2, 3); return pk(r, [0, 1]) === 0 ? R(`What is ${a}^${b} ÷ ${a}^${c}?`, a ** (b - c), [a ** (b / c), a ** (b + c), a * (b - c)], `Subtract the powers when you divide: ${a}^${b - c}.`) : R(`What is (${a}^${c})²?`, a ** (c * 2), [a ** (c + 2), a * c * 2, a ** c * 2], 'Multiply the powers: (a^m)^n = a^(m×n).');
    },
  ],
  'g-angles': [
    (d, r) => {
      if (d === 1) { const a = ri(r, 2, 8) * 10; return R(`Two angles add up to 90°. One is ${a}°. What is the other?`, 90 - a, [180 - a, a, 90 + a], 'Complementary angles add up to 90°.'); }
      if (d === 2) { const a = ri(r, 4, 16) * 10; return R(`Two straight lines cross. One angle is ${a}°. What is the angle vertically opposite it?`, a, [180 - a, 360 - a, 90 - a < 0 ? 90 : 90 - a], 'Vertically opposite angles are equal.'); }
      const a = ri(r, 6, 12) * 10, b = ri(r, 6, 12) * 10, c = ri(r, 6, 12) * 10; return R(`Three angles around a point are ${a}°, ${b}° and ${c}°. What is the fourth?`, 360 - a - b - c, [180 - a - b - c > 0 ? 180 - a - b - c : 360 - a - b, 360 - a - b, a + b + c - 180], 'Angles around a point add up to 360°.');
    },
    (d, r) => {
      if (d === 1) { const a = ri(r, 3, 15) * 10; return R(`An angle of ${a}° lies on a straight line next to angle y. What is y?`, 180 - a, [a, 90 - a > 0 ? 90 - a : 90, 360 - a], 'Angles on a straight line add up to 180°.'); }
      if (d === 2) { const a = ri(r, 4, 14) * 10; return R(`Two parallel lines are cut by a transversal. One alternate angle is ${a}°. What is the other alternate angle?`, a, [180 - a, 90, 360 - a], 'Alternate angles are equal.'); }
      const a = ri(r, 4, 8) * 10, b = ri(r, 5, 9) * 10, c = ri(r, 6, 10) * 10; return R(`Three angles of a quadrilateral are ${a}°, ${b}° and ${c}°. What is the fourth?`, 360 - a - b - c, [180 - a - b - c > 0 ? 180 - a - b - c : 90, 360 - a - b, a + b + c], 'Angles in a quadrilateral add up to 360°.');
    },
  ],
  'g-pyth': [
    (d, r) => {
      const t = pk(r, TRIPLES), k = ri(r, 1, 6), [a, b, c] = t.map((x) => x * k) as [number, number, number];
      if (d === 1) return R(`A right-angled triangle has shorter sides ${a} cm and ${b} cm. What is the hypotenuse?`, `${c} cm`, [`${a + b} cm`, `${c + 1} cm`, `${Math.abs(b - a)} cm`], `c² = ${a}² + ${b}² = ${c * c}.`);
      if (d === 2) return R(`The hypotenuse of a right-angled triangle is ${c} cm and one side is ${b} cm. What is the other side?`, `${a} cm`, [`${c - b} cm`, `${c + b} cm`, `${a + 1} cm`], `a² = ${c}² - ${b}² = ${a * a}.`);
      const sw = pk(r, [0, 1]);
      return sw === 0
        ? R(`A rectangle is ${a} m by ${b} m. How long is its diagonal?`, `${c} m`, [`${a + b} m`, `${c - 1} m`, `${(a * b) / 2} m`], 'The diagonal is the hypotenuse of a right-angled triangle.')
        : R(`What is the distance between the points (0, 0) and (${a}, ${b})?`, c, [a + b, c + 1, b - a === 0 ? c + 2 : Math.abs(b - a)], 'Use Pythagoras with the horizontal and vertical differences.');
    },
  ],
  'g-circle': [
    (d, r) => {
      const rad = pk(r, [7, 14, 21, 28, 35, 42]), dia = rad * 2;
      if (d === 1) return pk(r, [0, 1]) === 0 ? R(`A circle has diameter ${dia} cm. What is its radius?`, `${rad} cm`, [`${dia * 2} cm`, `${rad + 2} cm`, `${dia} cm`], 'Radius = diameter ÷ 2.') : R(`Using π = 22/7, what is the circumference of a circle with diameter ${dia} cm?`, `${(22 * dia) / 7} cm`, [`${(22 * dia * dia) / 7} cm`, `${(44 * dia) / 7} cm`, `${(22 * dia) / 7 + 7} cm`], 'Circumference = πd.');
      if (d === 2) return R(`Using π = 22/7, what is the area of a circle with diameter ${dia} cm?`, `${(22 * rad * rad) / 7} cm²`, [`${(22 * dia * dia) / 7} cm²`, `${(22 * dia) / 7} cm²`, `${(44 * rad) / 7} cm²`], 'Find the radius first (half the diameter), then use πr².');
      return pk(r, [0, 1]) === 0 ? R(`Using π = 22/7, what is the area of a semicircle of radius ${rad} cm?`, `${(11 * rad * rad) / 7} cm²`, [`${(22 * rad * rad) / 7} cm²`, `${(11 * rad) / 7} cm²`, `${(11 * rad * rad) / 7 + rad} cm²`], 'A semicircle is half of πr².') : R(`A wheel has radius ${rad} cm. Using π = 22/7, how far does it roll in one full turn?`, `${(44 * rad) / 7} cm`, [`${(22 * rad * rad) / 7} cm`, `${(22 * rad) / 7} cm`, `${(44 * rad) / 7 * 2} cm`], 'One turn covers the circumference, 2πr.');
    },
  ],
  's-prob': [
    (d, r) => {
      if (d === 1) { const n = pk(r, [4, 5, 6, 8, 10]), k = ri(r, 1, n - 1); return R(`A spinner has ${n} equal sections and ${k} of them are blue. What is the probability of landing on blue?`, fr(k, n), [fr(n - k, n), fr(k, n + 1), fr(1, k)].filter((x) => x !== fr(k, n)), 'Probability = favourable ÷ total.'); }
      if (d === 2) { const k = ri(r, 2, 6); return R(`A fair die is rolled. What is the probability of getting a number less than ${k}?`, fr(k - 1, 6), [fr(k, 6), fr(k + 1, 6), fr(1, 6)].filter((x) => x !== fr(k - 1, 6)), `${k - 1} of the 6 numbers are less than ${k}.`); }
      const a = ri(r, 2, 5), b = ri(r, 2, 6), t = a + b, kind = pk(r, [0, 1, 2]);
      if (kind === 0) return R('Two fair coins are tossed. What is the probability of two heads?', '1/4', ['1/2', '1/3', '3/4'], 'Heads then heads: 1/2 × 1/2.');
      if (kind === 1) return R(`A bag has ${a} red and ${b} blue balls. One is picked, put back, and another is picked. What is the probability both are red?`, fr(a * a, t * t), [fr(a * 2, t * 2), fr(a + a, t), fr(a * a, t)].filter((x) => x !== fr(a * a, t * t)), 'Multiply: P(red) × P(red), the ball was put back.');
      const N = t * ri(r, 3, 8); return R(`The probability of rain on a day is ${fr(a, t)}. About how many rainy days would you expect in ${N} days?`, (a * N) / t, [(b * N) / t, a * N, N - a], 'Expected number = probability × number of trials.');
    },
  ],
  'g-trig': [
    (d, r) => {
      const [a, b, c] = pk(r, TRIPLES) as [number, number, number];
      if (d !== 3) { const opp = pk(r, [a, b]), adj = opp === a ? b : a, fn = d === 1 ? pk(r, ['sin', 'cos']) : pk(r, ['tan', 'cos', 'sin']); const num = fn === 'sin' ? opp : fn === 'cos' ? adj : opp, den = fn === 'tan' ? adj : c; const wr = fn === 'sin' ? [`${adj}/${c}`, `${opp}/${adj}`, `${c}/${opp}`] : fn === 'cos' ? [`${opp}/${c}`, `${opp}/${adj}`, `${c}/${adj}`] : [`${adj}/${opp}`, `${opp}/${c}`, `${adj}/${c}`]; return R(`A right-angled triangle has sides ${a}, ${b} and ${c} (longest). For the angle opposite the side ${opp}, what is ${fn}?`, `${num}/${den}`, wr, fn === 'sin' ? 'sin = opposite ÷ hypotenuse.' : fn === 'cos' ? 'cos = adjacent ÷ hypotenuse.' : 'tan = opposite ÷ adjacent.'); }
      const h = pk(r, [8, 10, 14, 18, 24, 30]), kind = pk(r, [0, 1]);
      return kind === 0
        ? R(`A ramp ${h} m long rises at 30° to the ground. How high does it rise? (sin 30° = 0.5)`, `${h / 2} m`, [`${h} m`, `${h * 2} m`, `${h / 2 + 2} m`], 'Height = length × sin 30°.')
        : R(`A rope ${h} m long is stretched from the top of a pole to the ground at 60°. How far is its foot from the pole? (cos 60° = 0.5)`, `${h / 2} m`, [`${h} m`, `${h * 2} m`, `${h / 2 + 2} m`], 'Distance = rope × cos 60°.');
    },
    (d, r) => {
      const v = pk(r, [['sin 30°', '1/2'], ['cos 60°', '1/2'], ['tan 45°', '1'], ['sin 90°', '1'], ['cos 0°', '1'], ['sin 0°', '0'], ['cos 90°', '0'], ['sin 60°', '√3/2'], ['cos 30°', '√3/2'], ['tan 60°', '√3']]) as [string, string];
      if (d === 3) { const t = pk(r, [[30, 'sin θ = 1/2'], [45, 'tan θ = 1'], [60, 'cos θ = 1/2'], [60, 'tan θ = √3'], [30, 'cos θ = √3/2']]) as [number, string]; return R(`θ is an acute angle and ${t[1]}. What is θ?`, `${t[0]}°`, ['30°', '45°', '60°', '90°'].filter((x) => x !== `${t[0]}°`), 'Use the standard values of sin, cos and tan.'); }
      return R(`What is ${v[0]}?`, v[1], ['0', '1', '1/2', '√3/2', '√3'].filter((x) => x !== v[1]).slice(0, 3), 'These are standard values worth remembering.');
    },
  ],
  'a-log': [
    (d, r) => {
      if (d === 1) { const b = pk(r, [2, 3, 4, 5]), n = ri(r, 1, 4); return R(`What is log${SUB[b]} ${b ** n}?`, n, [b ** n, n + 1, b * n], `${b}^${n} = ${b ** n}, so the log is ${n}.`); }
      if (d === 2) {
        if (pk(r, [0, 1]) === 0) { const k = ri(r, 1, 3), B = pk(r, [2, 5, 20, 50]); return R(`What is log₁₀ ${B * 10 ** k} - log₁₀ ${B}?`, k, [k + 1, B, 10 ** k], 'log a - log b = log(a ÷ b).'); }
        const A = pk(r, [2, 4, 5, 20, 25, 50]); return R(`What is log₁₀ ${A} + log₁₀ ${100 / A}?`, 2, [1, 3, A + 100 / A], 'log a + log b = log(ab) = log 100 = 2.');
      }
      const b = pk(r, [2, 3, 5]), n = ri(r, 2, 4); return R(`Write ${n} log₁₀ ${b} as a single logarithm.`, `log₁₀ ${b ** n}`, [`log₁₀ ${b * n}`, `log₁₀ ${b + n}`, `${n}log₁₀ ${b * n}`], 'n log a = log (aⁿ).');
    },
  ],
  'g-circthm': [
    (d, r) => {
      if (d === 1) {
        const facts: Array<[string, string, string[], string]> = [
          ['What is the size of an angle in a semicircle?', '90°', ['60°', '180°', '45°'], 'The angle in a semicircle is always a right angle.'],
          ['A tangent touches a circle. What angle does it make with the radius at the point of contact?', '90°', ['60°', '180°', '45°'], 'A tangent is perpendicular to the radius.'],
          ['Two radii and a chord form a triangle. What kind of triangle is it?', 'Isosceles', ['Equilateral', 'Right-angled', 'Scalene'], 'Both radii are equal in length.'],
          ['What do we call a straight line from the centre of a circle to its edge?', 'Radius', ['Chord', 'Tangent', 'Arc'], 'The radius joins the centre to the circle.'],
          ['What do we call a straight line joining two points on a circle?', 'Chord', ['Radius', 'Tangent', 'Sector'], 'A chord has both ends on the circle.'],
          ['What do we call the longest chord of a circle?', 'Diameter', ['Radius', 'Tangent', 'Arc'], 'The diameter passes through the centre.'],
          ['What do we call a line that touches a circle at exactly one point?', 'Tangent', ['Chord', 'Secant', 'Diameter'], 'A tangent touches the circle once.'],
          ['What do we call part of the circumference of a circle?', 'Arc', ['Chord', 'Radius', 'Sector'], 'An arc is a piece of the circle’s edge.'],
          ['Angles in the same segment of a circle, standing on the same chord, are...', 'Equal', ['Supplementary', 'Double', 'Right angles'], 'Angles in the same segment are equal.'],
          ['What is the sum of the opposite angles of a cyclic quadrilateral?', '180°', ['90°', '360°', '270°'], 'Opposite angles of a cyclic quadrilateral add up to 180°.'],
          ['How many tangents can be drawn to a circle from a point outside it?', '2', ['1', '3', '4'], 'Two tangents touch the circle from an outside point.'],
          ['The perpendicular from the centre to a chord does what to the chord?', 'Bisects it', ['Doubles it', 'Is parallel to it', 'Makes it a tangent'], 'It cuts the chord into two equal parts.'],
        ];
        const f = pk(r, facts); return R(f[0], f[1], f[2], f[3]);
      }
      if (d === 2) { const t = ri(r, 4, 17) * 5; return pk(r, [0, 1]) === 0 ? R(`The angle at the circumference is ${t}°. What is the angle at the centre standing on the same arc?`, `${2 * t}°`, [`${t}°`, `${t / 2}°`, `${180 - t}°`], 'The angle at the centre is twice the angle at the circumference.') : R(`The angle at the centre is ${2 * t}°. What is the angle at the circumference on the same arc?`, `${t}°`, [`${4 * t}°`, `${2 * t}°`, `${180 - t}°`], 'The angle at the circumference is half the angle at the centre.'); }
      const a = ri(r, 5, 15) * 6; return pk(r, [0, 1]) === 0 ? R(`ABCD is a cyclic quadrilateral. Angle A is ${a}°. What is the opposite angle C?`, `${180 - a}°`, [`${a}°`, `${360 - a}°`, `${90 - a > 0 ? 90 - a : 45}°`], 'Opposite angles of a cyclic quadrilateral add up to 180°.') : R(`O is the centre of a circle. A and B are on the circle and angle AOB is ${2 * a}°. What is angle OAB?`, `${90 - a}°`, [`${a}°`, `${180 - 2 * a}°`, `${2 * a}°`], 'Triangle OAB is isosceles: subtract 2a from 180°, then halve.');
    },
  ],
  'a-int': [
    (d, r) => {
      const a = ri(r, 2, 9), n = ri(r, 1, 5), k = ri(r, 2, 4);
      if (d === 1) return pk(r, [0, 1]) === 0 ? R(`Integrate ${a} with respect to x.`, `${a}x + c`, [`${a} + c`, `x + c`, `${a}x² + c`], 'The integral of a constant k is kx.') : R(`Integrate x^${n} with respect to x.`, `x^${n + 1}/${n + 1} + c`, [`${n}x^${n - 1} + c`, `x^${n + 1} + c`, `x^${n}/${n} + c`], 'Add 1 to the power, divide by the new power.');
      if (d === 2) return R(`Integrate ${3 * a}x² + ${2 * n}x.`, `${a}x³ + ${n}x² + c`, [`${3 * a}x³ + ${2 * n}x² + c`, `${a}x³ + ${n}x + c`, `${6 * a}x + ${2 * n} + c`], 'Integrate each term: add 1 to the power and divide.');
      const kind = pk(r, [0, 1, 2, 3]);
      if (kind === 2) return R(`What is the value of the definite integral of ${2 * a}x from 0 to ${k}?`, a * k * k, [2 * a * k, a * k, a * k * k + a], `∫${2 * a}x dx = ${a}x²; put in ${k}.`);
      if (kind === 3) return R(`What is the area under the line y = ${a} from x = 0 to x = ${k + 2}?`, a * (k + 2), [a + k + 2, a * (k + 2) / 2, a * k], 'The area is a rectangle: height × width, which is ∫ a dx = ax.');
      return kind === 0 ? R(`What is the value of the definite integral of 3x² from 0 to ${k}?`, k ** 3, [3 * k * k, k ** 2, k ** 3 + 1], '∫3x² dx = x³; evaluate from 0 to ' + k + '.') : R(`What is the value of the definite integral of 2x from 1 to ${k + 1}?`, (k + 1) ** 2 - 1, [(k + 1) ** 2, 2 * k, k * k - 1], '∫2x dx = x²; subtract the value at the lower limit.');
    },
  ],
};
for (const [id, gens] of Object.entries(MORE)) GENERATORS[id] = [...(GENERATORS[id] ?? []), ...gens];
