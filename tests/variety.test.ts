import { describe, expect, it } from 'vitest';
import { conceptsOf } from '../src/data/concepts';
import { localQuestion } from '../src/data/conceptBank';
import { mulberry32 } from '../src/data/generators';

const sample = (id: string, d: 1 | 2 | 3, n = 400) => {
  const r = mulberry32(d * 31 + id.length);
  const out = new Map<string, NonNullable<ReturnType<typeof localQuestion>>>();
  for (let i = 0; i < n; i++) { const q = localQuestion(id, d, r, []); if (q) out.set(q.q, q); }
  return [...out.values()];
};

describe('Mathematics question variety (chunk 7)', () => {
  it('every Maths module has at least 10 different questions at every difficulty', () => {
    const low: string[] = [];
    for (const c of conceptsOf('Mathematics')) for (const d of [1, 2, 3] as const) { const n = sample(c.id, d).length; if (n < 10) low.push(`${c.id} d${d}=${n}`); }
    expect(low).toEqual([]);
  });

  it('answers recompute independently for patterns we can check', () => {
    const checks: Array<[string, RegExp, (m: RegExpMatchArray) => string]> = [
      ['m-indices', /^What is (\d+)²\?$/, (m) => String(Number(m[1]) ** 2)],
      ['m-indices', /^What is (\d+)³\?$/, (m) => String(Number(m[1]) ** 3)],
      ['m-indices', /^What is the cube root of (\d+)\?$/, (m) => String(Math.round(Number(m[1]) ** (1 / 3)))],
      ['m-indices', /^What is (\d+)\^(\d+) ÷ \1\^(\d+)\?$/, (m) => String(Number(m[1]) ** (Number(m[2]) - Number(m[3])))],
      ['g-pyth', /^A rectangle is (\d+) m by (\d+) m\. How long is its diagonal\?$/, (m) => `${Math.round(Math.hypot(Number(m[1]), Number(m[2])) * 1e6) / 1e6} m`],
      ['g-pyth', /^A right-angled triangle has shorter sides (\d+) cm and (\d+) cm\. What is the hypotenuse\?$/, (m) => `${Math.round(Math.hypot(Number(m[1]), Number(m[2])) * 1e6) / 1e6} cm`],
      ['g-pyth', /^The hypotenuse of a right-angled triangle is (\d+) cm and one side is (\d+) cm\. What is the other side\?$/, (m) => `${Math.sqrt(Number(m[1]) ** 2 - Number(m[2]) ** 2)} cm`],
      ['g-angles', /^Three angles around a point are (\d+)°, (\d+)° and (\d+)°\. What is the fourth\?$/, (m) => String(360 - Number(m[1]) - Number(m[2]) - Number(m[3]))],
      ['g-angles', /^Three angles of a quadrilateral are (\d+)°, (\d+)° and (\d+)°\. What is the fourth\?$/, (m) => String(360 - Number(m[1]) - Number(m[2]) - Number(m[3]))],
      ['a-log', /^What is log(?:₂|₃|₄|₅) (\d+)\?$/, (m) => ''],
      ['m-factors', /^What is the highest common factor \(HCF\) of (\d+) and (\d+)\?$/, (m) => { let a = Number(m[1]), b = Number(m[2]); while (b) [a, b] = [b, a % b]; return String(a); }],
      ['m-factors', /^What is the lowest common multiple \(LCM\) of (\d+) and (\d+)\?$/, (m) => { const a = Number(m[1]), b = Number(m[2]); let x = a, y = b; while (y) [x, y] = [y, x % y]; return String((a * b) / x); }],
      ['m-factors', /^Which of these is a prime number\?$/, () => ''],
      ['a-int', /^What is the value of the definite integral of 3x² from 0 to (\d+)\?$/, (m) => String(Number(m[1]) ** 3)],
    ];
    let hit = 0;
    for (const [id, re, ans] of checks) {
      for (const d of [1, 2, 3] as const) for (const q of sample(id, d)) {
        const m = q.q.match(re);
        if (!m) continue;
        hit++;
        const want = ans(m);
        if (want) expect(q.answer, q.q).toBe(want);
        if (re.source.includes('prime number')) { const n = Number(q.answer); for (let k = 2; k * k <= n; k++) expect(n % k, q.q).not.toBe(0); for (const o of q.options ?? []) if (o !== q.answer) { const v = Number(o); let prime = v > 1; for (let k = 2; k * k <= v; k++) if (v % k === 0) prime = false; expect(prime, `${o} must not be prime`).toBe(false); } }
        if (re.source.includes('log')) { const b = { '₂': 2, '₃': 3, '₄': 4, '₅': 5 }[q.q.match(/log(.)/)![1] as '₂'] as number; expect(b ** Number(q.answer), q.q).toBe(Number(m[1])); }
      }
    }
    expect(hit).toBeGreaterThan(50);
  });
});
