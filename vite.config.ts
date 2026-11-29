import { defineConfig, type Plugin } from 'vite';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { precacheList, swSource, versionOf, type BuildFile } from './scripts/swbuild';

/** After `vite build`: list dist/, then write dist/sw.js from public/sw.js with that list and a build version filled in. */
function kovaPrecache(): Plugin {
  let root = '.';
  let outDir = 'dist';
  return {
    name: 'kova-precache',
    apply: 'build',
    configResolved(c) { root = c.root; outDir = resolve(c.root, c.build.outDir); },
    closeBundle() {
      const names: string[] = [];
      const walk = (dir: string, rel: string): void => {
        for (const n of readdirSync(dir)) {
          const p = join(dir, n), r = rel ? `${rel}/${n}` : n;
          if (statSync(p).isDirectory()) walk(p, r); else names.push(r);
        }
      };
      walk(outDir, '');
      const list = precacheList(names);
      const files: BuildFile[] = list.map((name) => ({ name, data: readFileSync(join(outDir, name)) }));
      writeFileSync(join(outDir, 'sw.js'), swSource(readFileSync(join(root, 'public', 'sw.js'), 'utf8'), versionOf(files), list));
    },
  };
}

export default defineConfig({
  base: './',
  build: { target: 'es2022', sourcemap: false },
  plugins: [kovaPrecache()],
  test: { environment: 'node', testTimeout: 30000 },
});
