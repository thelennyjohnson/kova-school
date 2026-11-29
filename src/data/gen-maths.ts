import type { Level } from './types';
import type { Row } from './build';

/**
 * Mathematics questions are generated once, deterministically (fixed seed), so every answer is
 * computed by code and cannot be mistyped. The bank is therefore identical on every run and
 * question ids are stable. Nothing here runs at app start-up cost beyond a few hundred rows.
 */
type R = () => number;
type Gen = (r: R) => Row | null;
type LevelGens = [Gen[], Gen[], Gen[], Gen[], Gen[]];

export function rng(seed: number): R {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ri = (r: R, a: number, b: number): number => a + Math.floor(r() * (b - a + 1));
const pick = <T>(r: R, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;
const n = (x: number): string => x.toLocaleString('en-US');
const num = (x: number): string => String(+x.toFixed(6));
const naira = (x: number): string => `₦${n(x)}`;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const f2 = (h: number): string => (h / 100).toFixed(2);
const coprime = (a: number, b: number): boolean => gcd(a, b) === 1;

/** Three distinct wrong options from candidates (in order of plausibility), or null if there are not enough. */
function wrong3(ans: string, cands: (string | number)[]): [string, string, string] | null {
  const s: string[] = [];
  for (const c of cands.map(String)) if (c !== ans && !s.includes(c)) s.push(c);
  return s.length >= 3 ? [s[0] as string, s[1] as string, s[2] as string] : null;
}

function row(t: string, l: Level, q: string, ans: string | number, cands: (string | number)[], why: string): Row | null {
  const a = String(ans);
  const w = wrong3(a, cands);
  return w ? [t, l, q, a, w, why] : null;
}

/** Simplified fraction text: whole numbers and mixed numbers are written out ("1 1/6"). */
function frac(nu: number, de: number): string {
  const g = gcd(nu, de);
  const a = nu / g;
  const b = de / g;
  if (b === 1) return String(a);
  if (a > b) return `${Math.floor(a / b)} ${a % b}/${b}`;
  return `${a}/${b}`;
}

// ---------- Module 1: Number sense ----------
const numberSense = (T: string): LevelGens => [
  [
    (r) => {
      const d: number[] = [];
      while (d.length < 4) { const x = ri(r, 1, 9); if (!d.includes(x)) d.push(x); }
      const N = d[0]! * 1000 + d[1]! * 100 + d[2]! * 10 + d[3]!;
      const p = ri(r, 0, 3);
      const v = d[p]! * 10 ** (3 - p);
      const names = ['thousands', 'hundreds', 'tens', 'ones'];
      const others = [0, 1, 2, 3].filter((k) => k !== p).map((k) => n(d[p]! * 10 ** (3 - k)));
      return row(T, 1, `What is the value of the digit ${d[p]} in ${n(N)}?`, n(v), others, `The digit ${d[p]} is in the ${names[p]} place, so it stands for ${n(v)}.`);
    },
    (r) => {
      const a = ri(r, 11, 49), b = ri(r, 11, 49), s = a + b;
      return row(T, 1, `What is ${a} + ${b}?`, s, [s + 10, s - 10, s + 1, s - 1], `${a} + ${b} = ${s}.`);
    },
  ],
  [
    (r) => {
      const t = pick(r, [10, 100]);
      const N = ri(r, 101, 9899);
      const lo = Math.floor(N / t) * t;
      const ans = Math.round(N / t) * t;
      const coarse = t === 10 ? Math.round(N / 100) * 100 : Math.round(N / 10) * 10;
      return row(T, 2, `Round ${n(N)} to the nearest ${t}.`, n(ans), [n(lo), n(lo + t), n(coarse), n(ans + t)],
        `Look at the digit to the right of the ${t === 10 ? 'tens' : 'hundreds'} place. 5 or more rounds up, less than 5 rounds down.`);
    },
    (r) => {
      const a = ri(r, 300, 900), b = ri(r, 101, 299), d = a - b;
      return row(T, 2, `What is ${a} − ${b}?`, d, [d + 10, d - 10, d + 100, d - 100], `${a} − ${b} = ${d}. Borrow from the next place when a digit is too small.`);
    },
  ],
  [
    (r) => {
      const a = ri(r, 1200, 6999), b = ri(r, 1200, 2999), s = a + b;
      return row(T, 3, `What is ${n(a)} + ${n(b)}?`, n(s), [n(s + 10), n(s - 10), n(s + 100), n(s - 1000)], `Add place by place and carry when a column reaches 10: ${n(s)}.`);
    },
    (r) => {
      const base = ri(r, 1000, 8000);
      const xs: number[] = [];
      while (xs.length < 4) { const x = base + ri(r, 0, 150); if (!xs.includes(x)) xs.push(x); }
      const big = r() < 0.5;
      const ans = big ? Math.max(...xs) : Math.min(...xs);
      return row(T, 3, `Which number is the ${big ? 'largest' : 'smallest'}: ${xs.map(n).join(', ')}?`, n(ans), xs.filter((x) => x !== ans).map(n),
        `Compare digits from the left. The ${big ? 'largest' : 'smallest'} is ${n(ans)}.`);
    },
  ],
  [
    (r) => {
      const a = ri(r, 12, 49), b = ri(r, 11, 29), p = a * b;
      return row(T, 4, `What is ${a} × ${b}?`, n(p), [n(p + 10), n(p - 10), n(p + 100), n(p + a)], `${a} × ${b} = ${n(p)}.`);
    },
    (r) => {
      const b = ri(r, 6, 12), q = ri(r, 12, 99);
      return row(T, 4, `What is ${n(b * q)} ÷ ${b}?`, q, [q + 1, q - 1, q + 10, q - 10], `${b} × ${q} = ${n(b * q)}, so ${n(b * q)} ÷ ${b} = ${q}.`);
    },
  ],
  [
    (r) => {
      const a = ri(r, 2, 20), b = ri(r, 2, 9), c = ri(r, 2, 9), d = ri(r, 1, 9);
      const ans = a + b * c - d;
      return row(T, 5, `What is ${a} + ${b} × ${c} − ${d}?`, ans, [(a + b) * c - d, a + b * c + d, ans + c, ans - c],
        `Multiply first: ${b} × ${c} = ${b * c}. Then ${a} + ${b * c} − ${d} = ${ans}.`);
    },
    (r) => {
      const [x, y] = pick(r, [[4, 6], [6, 8], [9, 12], [10, 15], [8, 12], [12, 18], [15, 20]] as const);
      const l = (x * y) / gcd(x, y);
      return row(T, 5, `What is the lowest common multiple (LCM) of ${x} and ${y}?`, l, [x * y, gcd(x, y), x + y, l * 2],
        `List multiples of each number. The smallest one they share is ${l}.`);
    },
  ],
];

// ---------- Module 2: Fractions ----------
const fractions = (T: string): LevelGens => [
  [
    (r) => {
      const d = pick(r, [2, 4, 5, 10]);
      const N = d * ri(r, 3, 25);
      return row(T, 1, `What is 1/${d} of ${N}?`, N / d, [N * d, N - d, d, N / d + 1], `To find 1/${d} of a number, divide it by ${d}: ${N} ÷ ${d} = ${N / d}.`);
    },
  ],
  [
    (r) => {
      const b = ri(r, 2, 6), a = ri(r, 1, b - 1), k = ri(r, 2, 9);
      if (!coprime(a, b)) return null;
      return row(T, 2, `${a}/${b} = ?/${b * k}. What is the missing number?`, a * k, [a * k + 1, a * k - 1, a + k, a * b],
        `The denominator was multiplied by ${k}, so multiply the numerator by ${k}: ${a} × ${k} = ${a * k}.`);
    },
  ],
  [
    (r) => {
      const y = ri(r, 3, 12), x = ri(r, 1, y - 1), k = ri(r, 2, 8);
      if (!coprime(x, y)) return null;
      return row(T, 3, `Simplify ${x * k}/${y * k}.`, `${x}/${y}`, [`${y}/${x}`, `${x + 1}/${y}`, `${x}/${y + 1}`, `${x * k}/${y * k - 1}`],
        `Divide the top and bottom by ${k}: ${x * k}/${y * k} = ${x}/${y}.`);
    },
  ],
  [
    (r) => {
      const [b1, b2] = pick(r, [[2, 3], [2, 4], [3, 6], [4, 6], [3, 4], [2, 5], [4, 8], [5, 10], [3, 9], [6, 8]] as const);
      const a1 = ri(r, 1, b1 - 1), a2 = ri(r, 1, b2 - 1);
      if (!coprime(a1, b1) || !coprime(a2, b2)) return null;
      const l = (b1 * b2) / gcd(b1, b2);
      const top = (a1 * l) / b1 + (a2 * l) / b2;
      const ans = frac(top, l);
      return row(T, 4, `What is ${a1}/${b1} + ${a2}/${b2}?`, ans, [frac(a1 + a2, b1 + b2), `${a1 + a2}/${b1 + b2}`, frac(a1 + a2, l), frac(a1 + a2, b1 * b2)],
        `Use a common denominator of ${l}: ${(a1 * l) / b1}/${l} + ${(a2 * l) / b2}/${l} = ${top}/${l} = ${ans}.`);
    },
  ],
  [
    (r) => {
      const [a, b, c, d] = [ri(r, 1, 5), ri(r, 2, 7), ri(r, 1, 5), ri(r, 2, 7)];
      if (a >= b || c >= d) return null;
      const ans = frac(a * c, b * d);
      return row(T, 5, `What is ${a}/${b} × ${c}/${d}?`, ans, [frac(a * d, b * c), frac(a + c, b + d), `${a * c}/${b + d}`, frac(a * c, b * d + 1)],
        `Multiply the numerators and the denominators: ${a * c}/${b * d}, then simplify to ${ans}.`);
    },
    (r) => {
      const [a, b, c, d] = [ri(r, 1, 5), ri(r, 2, 7), ri(r, 1, 5), ri(r, 2, 7)];
      if (a >= b || c >= d) return null;
      const ans = frac(a * d, b * c);
      return row(T, 5, `What is ${a}/${b} ÷ ${c}/${d}?`, ans, [frac(a * c, b * d), frac(b * c, a * d), frac(a + d, b + c), `${a * d}/${b * c + 1}`],
        `To divide by a fraction, multiply by its reciprocal: ${a}/${b} × ${d}/${c} = ${ans}.`);
    },
    (r) => {
      const b = pick(r, [4, 5, 8, 10]), a = ri(r, 2, b - 1);
      if (!coprime(a, b)) return null;
      const N = b * ri(r, 4, 30);
      const ans = (a * N) / b;
      return row(T, 5, `What is ${a}/${b} of ${n(N)}?`, n(ans), [n(N / b), n(N - ans), n(a * N), n(ans + b)],
        `Find 1/${b} first: ${n(N)} ÷ ${b} = ${n(N / b)}. Then multiply by ${a}: ${n(ans)}.`);
    },
  ],
];

// ---------- Module 3: Decimals ----------
const decimals = (T: string): LevelGens => [
  [
    (r) => {
      const t = ri(r, 2, 9);
      const h = (t - 1) * 10 + ri(r, 1, 9);
      const A = (t / 10).toFixed(1), B = f2(h);
      const first = r() < 0.5;
      return row(T, 1, `Which is bigger: ${first ? A : B} or ${first ? B : A}?`, A, [B, 'They are equal', 'It cannot be told'],
        `Compare the tenths first: ${A} is ${t} tenths, while ${B} has only ${t - 1} tenths and some hundredths.`);
    },
  ],
  [
    (r) => {
      const h = ri(r, 101, 999);
      const tenths = Math.floor(h / 10) + (h % 10 >= 5 ? 1 : 0);
      const ans = (tenths / 10).toFixed(1);
      const down = (Math.floor(h / 10) / 10).toFixed(1), up = ((Math.floor(h / 10) + 1) / 10).toFixed(1);
      return row(T, 2, `Round ${f2(h)} to 1 decimal place.`, ans, [down, up, String(Math.round(h / 100)), f2(h)],
        `Look at the hundredths digit, ${h % 10}. ${h % 10 >= 5 ? 'It is 5 or more, so round up' : 'It is less than 5, so round down'}: ${ans}.`);
    },
  ],
  [
    (r) => {
      const a = ri(r, 150, 999), b = ri(r, 150, 999);
      const add = r() < 0.5;
      const [x, y] = add ? [a, b] : [Math.max(a, b), Math.min(a, b)];
      const res = add ? x + y : x - y;
      return row(T, 3, `What is ${f2(x)} ${add ? '+' : '−'} ${f2(y)}?`, f2(res), [f2(res + 10), f2(res - 10), f2(res + 1), f2(res + 100)],
        `Line up the decimal points and ${add ? 'add' : 'subtract'} column by column: ${f2(res)}.`);
    },
  ],
  [
    (r) => {
      const t = ri(r, 12, 98), k = ri(r, 3, 9);
      if (t % 10 === 0) return null;
      const p = t * k;
      return row(T, 4, `What is ${num(t / 10)} × ${k}?`, num(p / 10), [num(p / 100), num(p), num(p / 10 + 0.1), num(p / 10 - 0.1)],
        `${t} × ${k} = ${p}, and ${num(t / 10)} has one decimal place, so the answer is ${num(p / 10)}.`);
    },
    (r) => {
      const h = ri(r, 105, 995), m = pick(r, [10, 100]);
      if (h % 10 === 0) return null;
      return row(T, 4, `What is ${f2(h)} × ${m}?`, num((h * m) / 100), [num((h * m) / 1000), num((h * m) / 10), num((h * m) / 10000), num((h * m) / 100 + 1)],
        `Multiplying by ${m} moves the decimal point ${m === 10 ? 'one place' : 'two places'} to the right.`);
    },
  ],
  [
    (r) => {
      const q = ri(r, 5, 60), k = ri(r, 2, 9);
      const ans = q / 10;
      return row(T, 5, `What is ${num((q * k) / 10)} ÷ ${k}?`, num(ans), [num(ans / 10), num(ans * 10), num(ans + 0.1), num(ans - 0.1)],
        `${num((q * k) / 10)} ÷ ${k} = ${num(ans)}, because ${num(ans)} × ${k} = ${num((q * k) / 10)}.`);
    },
    (r) => {
      const [a, b, ans] = pick(r, [[1, 4, 0.25], [3, 4, 0.75], [1, 8, 0.125], [3, 8, 0.375], [5, 8, 0.625], [1, 5, 0.2], [3, 5, 0.6], [7, 20, 0.35], [9, 20, 0.45], [1, 20, 0.05]] as const);
      return row(T, 5, `Write ${a}/${b} as a decimal.`, num(ans), [`0.${a}${b}`, num(ans * 10), num(ans / 10), `${a}.${b}`],
        `Divide the numerator by the denominator: ${a} ÷ ${b} = ${num(ans)}.`);
    },
  ],
];

// ---------- Module 4: Percentages ----------
const percentages = (T: string): LevelGens => [
  [
    (r) => {
      const N = 10 * ri(r, 2, 50);
      return row(T, 1, `What is 10% of ${N}?`, N / 10, [N / 100, N * 10, N / 5, N / 2], `10% means one tenth. ${N} ÷ 10 = ${N / 10}.`);
    },
  ],
  [
    (r) => {
      const p = pick(r, [50, 25]);
      const N = 4 * ri(r, 3, 60);
      const ans = (N * p) / 100;
      return row(T, 2, `What is ${p}% of ${N}?`, ans, [N / 2, N / 4, N / 10, N / 5, N - ans, ans * 2].filter((x) => x !== ans),
        p === 50 ? `50% is a half: ${N} ÷ 2 = ${ans}.` : `25% is a quarter: ${N} ÷ 4 = ${ans}.`);
    },
  ],
  [
    (r) => {
      const p = pick(r, [5, 15, 30, 35, 45, 60, 75]);
      const N = 20 * ri(r, 2, 40);
      const ans = (N * p) / 100;
      return row(T, 3, `What is ${p}% of ${N}?`, ans, [ans * 10, N - ans, ans + 5, ans - 5], `${p}% of ${N} = ${p} ÷ 100 × ${N} = ${ans}.`);
    },
  ],
  [
    (r) => {
      const N = 100 * ri(r, 2, 20), p = pick(r, [10, 20, 25, 50]);
      const inc = (N * p) / 100;
      if (r() < 0.5) {
        return row(T, 4, `A bag of rice costs ${naira(N)}. The price rises by ${p}%. What is the new price?`, naira(N + inc), [naira(inc), naira(N - inc), naira(N + p), naira(N + 2 * inc)],
          `${p}% of ${naira(N)} is ${naira(inc)}. Add it to the old price: ${naira(N + inc)}.`);
      }
      return row(T, 4, `A shirt costs ${naira(N)}. A discount of ${p}% is given. What is the sale price?`, naira(N - inc), [naira(inc), naira(N + inc), naira(N - p), naira(N - 2 * inc)],
        `${p}% of ${naira(N)} is ${naira(inc)}. Subtract it from the old price: ${naira(N - inc)}.`);
    },
  ],
  [
    (r) => {
      const P = pick(r, [20, 25, 40, 60, 75, 80, 5, 15, 35, 45]);
      const b = 20 * ri(r, 2, 15), a = (b * P) / 100;
      return row(T, 5, `${a} out of ${b} is what percentage?`, `${P}%`, [`${a}%`, `${P + 10}%`, `${100 - P}%`, `${P - 5}%`], `(${a} ÷ ${b}) × 100 = ${P}%.`);
    },
    (r) => {
      const O = 500 * ri(r, 2, 12), p = pick(r, [10, 20, 25, 40]);
      const X = (O * (100 - p)) / 100;
      return row(T, 5, `After a ${p}% discount, a bag costs ${naira(X)}. What was the original price?`, naira(O),
        [naira(Math.round((X * (100 + p)) / 100)), naira(X + p), naira(O + 100), naira(O - 100)],
        `The sale price is ${100 - p}% of the original. ${naira(X)} ÷ ${100 - p} × 100 = ${naira(O)}.`);
    },
  ],
];

// ---------- Module 5: Ratios ----------
const ratios = (T: string): LevelGens => [
  [
    (r) => {
      const y = ri(r, 2, 9), x = ri(r, 1, y - 1), k = ri(r, 2, 9);
      if (!coprime(x, y)) return null;
      return row(T, 1, `Simplify the ratio ${x * k}:${y * k}.`, `${x}:${y}`, [`${y}:${x}`, `${x + 1}:${y}`, `${x}:${y + 1}`, `${x * k}:${y}`], `Divide both parts by ${k}: ${x}:${y}.`);
    },
  ],
  [
    (r) => {
      const y = ri(r, 2, 9), x = ri(r, 1, y - 1), k = ri(r, 2, 9);
      if (!coprime(x, y)) return null;
      return row(T, 2, `${x}:${y} = ${x * k}:?  What is the missing number?`, y * k, [y * k + 1, y * k - 1, y + k, y * k + x], `Both parts are multiplied by ${k}: ${y} × ${k} = ${y * k}.`);
    },
  ],
  [
    (r) => {
      const y = ri(r, 2, 7), x = ri(r, 1, y - 1);
      if (!coprime(x, y)) return null;
      const t = x + y, N = t * 100 * ri(r, 1, 12);
      const big = r() < 0.5;
      const ans = (N / t) * (big ? y : x), other = (N / t) * (big ? x : y);
      return row(T, 3, `Share ${naira(N)} in the ratio ${x}:${y}. What is the ${big ? 'larger' : 'smaller'} share?`, naira(ans), [naira(other), naira(N / 2), naira(ans + t * 100), naira(ans - t * 100)],
        `There are ${t} equal parts. One part is ${naira(N / t)}, so the ${big ? 'larger' : 'smaller'} share is ${naira(ans)}.`);
    },
  ],
  [
    (r) => {
      const a = ri(r, 3, 8), b = ri(r, 2, 12), u = 10 * ri(r, 3, 30);
      if (a === b) return null;
      return row(T, 4, `${a} pens cost ${naira(a * u)}. How much do ${b} pens cost?`, naira(u * b), [naira(a * u + b), naira(a * u * b), naira(u * b + u), naira(u * b - u)],
        `One pen costs ${naira(a * u)} ÷ ${a} = ${naira(u)}. So ${b} pens cost ${naira(u * b)}.`);
    },
  ],
  [
    (r) => {
      const y = ri(r, 2, 8), x = ri(r, 1, 7), k = ri(r, 3, 12);
      if (x === y || !coprime(x, y)) return null;
      return row(T, 5, `The ratio of boys to girls in a class is ${x}:${y}. There are ${x * k} boys. How many students are in the class?`, (x + y) * k, [y * k, x * k + y, (x + y) * k + k, x + y],
        `One part is ${k} students. Total parts: ${x + y}. So ${x + y} × ${k} = ${(x + y) * k} students.`);
    },
  ],
];

// ---------- Module 6: Algebra foundations ----------
const algebra = (T: string): LevelGens => [
  [
    (r) => {
      const a = ri(r, 2, 20), x = ri(r, 3, 30), b = a + x;
      return row(T, 1, `Solve x + ${a} = ${b}.`, x, [b + a, x + 1, x - 1, a], `Subtract ${a} from both sides: x = ${b} − ${a} = ${x}.`);
    },
  ],
  [
    (r) => {
      const k = ri(r, 2, 9), v = ri(r, 2, 9);
      if (k === v) return null;
      return row(T, 2, `What is ${k}a when a = ${v}?`, k * v, [k + v, k * v + 1, k * v - 1, k * v + k], `${k}a means ${k} × a = ${k} × ${v} = ${k * v}.`);
    },
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, 1, 9), v = ri(r, 2, 9);
      return row(T, 2, `What is ${a}x + ${b} when x = ${v}?`, a * v + b, [a + v + b, a * (v + b), a * v - b, a * v + b + a], `${a} × ${v} + ${b} = ${a * v} + ${b} = ${a * v + b}.`);
    },
  ],
  [
    (r) => {
      const a = ri(r, 2, 9), x = ri(r, 2, 15);
      return row(T, 3, `Solve ${a}x = ${a * x}.`, x, [a * x * a, a + x, a * x - a, x + 1], `Divide both sides by ${a}: x = ${a * x} ÷ ${a} = ${x}.`);
    },
    (r) => {
      const a = ri(r, 2, 15), x = ri(r, 3, 30), c = x - a;
      if (c <= 0) return null;
      return row(T, 3, `Solve x − ${a} = ${c}.`, x, [c - a, a * c, c, x + 1], `Add ${a} to both sides: x = ${c} + ${a} = ${x}.`);
    },
  ],
  [
    (r) => {
      const a = ri(r, 2, 9), b = ri(r, 1, 15), x = ri(r, 2, 15), plus = r() < 0.5;
      const c = plus ? a * x + b : a * x - b;
      if (c <= 0) return null;
      return row(T, 4, `Solve ${a}x ${plus ? '+' : '−'} ${b} = ${c}.`, x, [plus ? c - b : c + b, x + 1, x - 1, (plus ? c + b : c - b) / a].filter((v) => Number.isInteger(+v)),
        `${plus ? 'Subtract' : 'Add'} ${b}: ${a}x = ${a * x}. Then divide by ${a}: x = ${x}.`);
    },
  ],
  [
    (r) => {
      const k = ri(r, 2, 9), a = ri(r, 2, 9);
      return row(T, 5, `Expand ${k}(x + ${a}).`, `${k}x + ${k * a}`, [`${k}x + ${a}`, `x + ${k * a}`, `${k}x + ${k + a}`, `${k + 1}x + ${k * a}`], `Multiply both terms inside the bracket by ${k}: ${k}x + ${k * a}.`);
    },
    (r) => {
      const a = ri(r, 2, 8), c = ri(r, 2, 8), d = ri(r, 1, 6), b = d + ri(r, 1, 8);
      return row(T, 5, `Simplify ${a}x + ${b} + ${c}x − ${d}.`, `${a + c}x + ${b - d}`, [`${a + c}x + ${b + d}`, `${a * c}x + ${b - d}`, `${b - d}x + ${a + c}`, `${a + c}x − ${b - d}`],
        `Add the x terms: ${a + c}x. Combine the numbers: ${b} − ${d} = ${b - d}.`);
    },
  ],
];

export interface MathsRows {
  /** Level order 1..5, 8 per level. */
  placement: Row[];
  /** Level order 1..5, 6 per level. */
  game: Row[];
  /** One array of 10 rows per module (levels 1,1,2,2,3,3,4,4,5,5). */
  modules: Row[][];
}

export function generateMaths(titles: readonly string[]): MathsRows {
  const G: LevelGens[] = [numberSense, fractions, decimals, percentages, ratios, algebra].map((f, i) => f(titles[i] as string));
  const seen = new Set<string>();
  const r = rng(20261127);
  const make = (m: number, level: Level): Row => {
    for (let t = 0; t < 1000; t++) {
      const g = pick(r, G[m]![level - 1] as Gen[]);
      const rw = g(r);
      if (rw && !seen.has(rw[2])) { seen.add(rw[2]); return rw; }
    }
    throw new Error(`maths generator exhausted: module ${m} level ${level}`);
  };
  const levels: Level[] = [1, 2, 3, 4, 5];
  const placement = levels.flatMap((L) => Array.from({ length: 8 }, (_, j) => make(j % 6, L)));
  const game = levels.flatMap((L) => Array.from({ length: 6 }, (_, j) => make(j % 6, L)));
  const spread: Level[] = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5];
  const modules = titles.map((_, m) => spread.map((L) => make(m, L)));
  return { placement, game, modules };
}
