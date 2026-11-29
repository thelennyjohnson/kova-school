import { describe, expect, it } from 'vitest';
import { esc, today } from '../src/core/dom';

describe('dom helpers', () => {
  it('escapes HTML', () => {
    expect(esc('<b>"x"</b>&')).toBe('&lt;b&gt;&quot;x&quot;&lt;/b&gt;&amp;');
  });
  it('formats today as YYYY-MM-DD', () => {
    expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
