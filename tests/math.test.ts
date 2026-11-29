import { describe, expect, it } from 'vitest';
import { rich } from '../src/core/math';

const frac = (n: string, d: string): string => `<span class="mn" aria-hidden="true">${n}</span><span class="md" aria-hidden="true">${d}</span>`;

describe('rich(): plain text maths', () => {
  it('draws 2/3 as a stacked fraction', () => {
    expect(rich('2/3')).toContain(frac('2', '3'));
  });
  it('keeps a mixed number together: 1 2/3', () => {
    const h = rich('What is 1 2/3 + 1/3?');
    expect(h).toContain('1<span class="mf"');
    expect(h).toContain(frac('2', '3'));
    expect(h).toContain(frac('1', '3'));
  });
  it('handles algebraic and bracketed fractions', () => {
    expect(rich('x/2')).toContain(frac('x', '2'));
    expect(rich('(a+b)/c')).toContain(frac('a+b', 'c'));
    expect(rich('√3/2')).toContain('class="mr"');
  });
  it('draws powers and roots', () => {
    expect(rich('2^4')).toBe('2<sup class="mu">4</sup>');
    expect(rich('a^(m+n)')).toBe('a<sup class="mu">m+n</sup>');
    expect(rich('√49')).toContain('<span class="mo">49</span>');
    expect(rich('√49')).toContain('class="mr"');
    expect(rich('sqrt(16)')).toContain('class="mr"');
  });
  it('leaves units, dates, years and prose alone', () => {
    for (const s of ['10 m/s', 'km/h', 'kg/m³', '12/05/2026', '2025/26', 'and/or', 'a/b', 'f(x)/2', '0.5/2']) {
      expect(rich(s)).toBe(s);
    }
  });
  it('is safe: HTML in the text is escaped, even next to maths', () => {
    const h = rich('<img src=x onerror=alert(1)> 1/2 & "q"');
    expect(h).not.toContain('<img');
    expect(h).toContain('&lt;img');
    expect(h).toContain('&amp;');
    expect(rich('<b>2^3</b>')).toBe('&lt;b&gt;2<sup class="mu">3</sup>&lt;/b&gt;');
  });
  it('gives screen readers a spoken form', () => {
    expect(rich('2/3')).toContain('aria-label="2 over 3"');
  });
  it('returns plain escaped text when there is no notation', () => {
    expect(rich('Reflection')).toBe('Reflection');
    expect(rich(42)).toBe('42');
  });
});

describe('rich(): $...$ LaTeX subset', () => {
  it('renders \\frac and powers inline', () => {
    const h = rich('Solve $\\frac{x+1}{2} = 3^{2}$ now');
    expect(h).toContain('class="mx"');
    expect(h).toContain(frac('<i>x</i>+1', '2'));
    expect(h).toContain('<sup class="mu">2</sup>');
  });
  it('renders $$...$$ as a boxed equation', () => {
    const h = rich('$$E = \\frac{1}{2} m v^{2}$$');
    expect(h).toContain('class="mbox"');
    expect(h).toContain(frac('1', '2'));
  });
  it('renders physics notation: greek, vectors, text, roots', () => {
    const h = rich('$\\vec{F} = m\\vec{a}, \\Delta t, \\theta, \\sqrt[3]{x}, \\text{ m/s}$');
    expect(h).toContain('class="mv"');
    expect(h).toContain('Δ');
    expect(h).toContain('θ');
    expect(h).toContain('class="mr"');
    expect(h).toContain(' m/s');
  });
  it('does not mistake prices for maths', () => {
    expect(rich('It costs $5 and $10')).toBe('It costs $5 and $10');
  });
  it('escapes HTML inside maths and survives bad input', () => {
    expect(rich('$<script>alert(1)</script>$')).not.toContain('<script>');
    expect(() => rich('$\\frac{1}{$')).not.toThrow();
    expect(() => rich('$' + '{'.repeat(200) + '$')).not.toThrow();
    expect(rich('$\\unknown{1}$')).toContain('\\unknown');
  });
});
