/**
 * Build-time helpers for `public/sw.js`. Pure (no Node imports) so they are unit-tested and type-check anywhere.
 * `vite.config.ts` lists the finished `dist/`, calls these, and writes `dist/sw.js`.
 */
export interface BuildFile { name: string; data: string | Uint8Array }

/** Files worth saving for offline use: everything in the build except the worker itself, source maps, dotfiles and the music files (big; offline the built-in synthesised music plays instead). */
export function precacheList(names: string[]): string[] {
  const list = names.filter((n) => n !== 'sw.js' && !n.startsWith('music/') && !n.endsWith('.map') && !n.split('/').some((p) => p.startsWith('.'))).sort();
  if (!list.includes('index.html')) throw new Error('precache: index.html is missing from the build');
  return list;
}

/** Short fingerprint of the build (names and bytes): a new deploy gets a new cache name, so the old one is replaced. */
export function versionOf(files: BuildFile[]): string {
  let a = 0x811c9dc5, b = 0x01000193 ^ 0x5bd1e995;
  const eat = (x: number): void => { a = Math.imul(a ^ x, 0x01000193) >>> 0; b = Math.imul(b + x + 1, 0x85ebca6b) >>> 0; b ^= b >>> 13; };
  const enc = new TextEncoder();
  for (const f of [...files].sort((p, q) => (p.name < q.name ? -1 : 1))) {
    for (const x of enc.encode(f.name + '\0')) eat(x);
    for (const x of typeof f.data === 'string' ? enc.encode(f.data) : f.data) eat(x);
  }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}

const VERSION_MARK = "'__KOVA_VERSION__'";
const LIST_MARK = /\/\*__KOVA_PRECACHE__\*\/\[\]\/\*__END__\*\//;

/** Fills the template's two placeholders. Throws if either is missing, so a broken template never ships silently. */
export function swSource(template: string, version: string, list: string[]): string {
  if (!template.includes(VERSION_MARK) || !LIST_MARK.test(template)) throw new Error('sw.js template lost its placeholders');
  return template.replace(VERSION_MARK, JSON.stringify(version)).replace(LIST_MARK, () => JSON.stringify(list));
}
