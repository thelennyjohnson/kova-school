import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { precacheList, swSource, versionOf } from '../scripts/swbuild';

const template = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');

describe('service worker build step', () => {
  it('saves the whole build except the worker, source maps and dotfiles', () => {
    const l = precacheList(['sw.js', 'index.html', 'assets/a-1.js', 'assets/a-1.js.map', 'icon-192.png', '.DS_Store', 'assets/.x']);
    expect(l).toEqual(['assets/a-1.js', 'icon-192.png', 'index.html']);
  });
  it('refuses a build with no index.html', () => {
    expect(precacheList(['index.html', 'music/house.mp3', 'assets/a.js'])).toEqual(['assets/a.js', 'index.html']);
    expect(() => precacheList(['assets/a.js'])).toThrow();
  });
  it('gives a new cache name when any file changes, and the same name when nothing does', () => {
    const a = [{ name: 'index.html', data: 'x' }, { name: 'assets/a.js', data: new Uint8Array([1, 2, 3]) }];
    const same = [a[1] as { name: string; data: Uint8Array }, a[0] as { name: string; data: string }];
    expect(versionOf(a)).toBe(versionOf(same));
    expect(versionOf(a)).toMatch(/^[0-9a-f]{16}$/);
    expect(versionOf([a[0] as { name: string; data: string }, { name: 'assets/a.js', data: new Uint8Array([1, 2, 4]) }])).not.toBe(versionOf(a));
  });
  it('fills both placeholders in the real template', () => {
    const out = swSource(template, 'abc123', ['index.html', 'assets/a-1.js']);
    expect(out).toContain("const VERSION = \"abc123\";");
    expect(out).toContain('["index.html","assets/a-1.js"]');
    expect(out).not.toContain('__KOVA_');
  });
  it('fails loudly if the template loses a placeholder', () => {
    expect(() => swSource('const VERSION = "x";', 'v', [])).toThrow();
  });
  it('the worker never caches Firebase, Gemini or YouTube calls and has no skipWaiting', () => {
    const code = template.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    expect(code).not.toMatch(/skipWaiting\(/);
    expect(code).toMatch(/fonts\.googleapis\.com/);
    expect(code).not.toMatch(/youtube|firebase|generativelanguage|recaptcha/i);
    // the only other host the worker ever touches is the font host; everything else is left to the network
    expect([...code.matchAll(/hostname === '([^']+)'/g)].map((m) => m[1])).toEqual(['fonts.googleapis.com', 'fonts.gstatic.com']);
  });
});
