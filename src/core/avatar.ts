/**
 * Generated profile pictures: a small "orb" character drawn from a number (the "seed"), as an inline SVG.
 * Soft round body, pastel gradient, tiny face. Not a human (no skin or hair), unique per seed.
 * No images, no network, no emoji. Same seed = same picture, so it is saved as a single number.
 */

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const newSeed = (): number => 1 + Math.floor(Math.random() * 999_999);

const f = (n: number): string => n.toFixed(1);
const hsl = (h: number, s: number, l: number): string => `hsl(${Math.round(((h % 360) + 360) % 360)} ${s}% ${l}%)`;

/** A smooth closed blob through the points (Catmull-Rom converted to cubic curves). */
function blob(pts: Array<[number, number]>): string {
  const n = pts.length;
  const p = (i: number): [number, number] => pts[(i + n) % n] as [number, number];
  let d = `M${f(p(0)[0])} ${f(p(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const a = p(i - 1), b = p(i), c = p(i + 1), e = p(i + 2);
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + 'Z';
}

/** A 100x100 round picture. Pass the pixel size for the wrapper; the SVG itself scales to fit. */
export function avatarSvg(seed: number): string {
  const r = rng(seed || 1);
  const id = `av${seed || 1}`;
  const h = Math.floor(r() * 360), h2 = h + 25 + Math.floor(r() * 50);
  const body = 5 + Math.floor(r() * 3);
  const eyes = Math.floor(r() * 4), mouth = Math.floor(r() * 4), feat = Math.floor(r() * 4);
  const sparkle = Math.floor(r() * 3);
  const wide = 29 + r() * 3, tall = 27 + r() * 3;
  const cx = 50, cy = 56;
  const pts: Array<[number, number]> = Array.from({ length: body }, (_, i) => {
    const a = (i / body) * Math.PI * 2 - Math.PI / 2 + (r() - 0.5) * 0.3, k = 0.93 + r() * 0.14;
    return [cx + Math.cos(a) * wide * k, cy + Math.sin(a) * tall * k];
  });
  const base = hsl(h, 70, 76), light = hsl(h2, 85, 90), deep = hsl(h, 55, 62), ink = hsl(h, 35, 24);
  const bgA = hsl(h2, 70, 94), bgB = hsl(h, 70, 88), cheek = hsl(h + 335, 90, 78);
  const nub = (x: number, y: number, rad: number): string => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${deep}"/>`;
  const feature = [
    '',
    nub(cx - wide - 1, cy + 6, 6.5) + nub(cx + wide + 1, cy + 6, 6.5),
    nub(cx - 17, cy - tall + 3, 7) + nub(cx + 17, cy - tall + 3, 7),
    `<path d="M50 ${f(cy - tall + 2)} C50 ${f(cy - tall - 6)} 52 ${f(cy - tall - 9)} 55 ${f(cy - tall - 10)}" stroke="${deep}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="56" cy="${f(cy - tall - 11)}" r="4.5" fill="${hsl(h2, 85, 80)}"/>`,
  ][feat];
  const ey = cy - 3, ex = 9.5;
  const eyeSvg = [
    `<circle cx="${50 - ex}" cy="${ey}" r="3.6" fill="${ink}"/><circle cx="${50 + ex}" cy="${ey}" r="3.6" fill="${ink}"/>`,
    `<ellipse cx="${50 - ex}" cy="${ey}" rx="4" ry="5" fill="${ink}"/><ellipse cx="${50 + ex}" cy="${ey}" rx="4" ry="5" fill="${ink}"/><circle cx="${50 - ex + 1.3}" cy="${ey - 1.8}" r="1.4" fill="#fff"/><circle cx="${50 + ex + 1.3}" cy="${ey - 1.8}" r="1.4" fill="#fff"/>`,
    `<path d="M${50 - ex - 4} ${ey + 1.5} Q${50 - ex} ${ey - 5} ${50 - ex + 4} ${ey + 1.5}M${50 + ex - 4} ${ey + 1.5} Q${50 + ex} ${ey - 5} ${50 + ex + 4} ${ey + 1.5}" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    `<path d="M${50 - ex - 4} ${ey + 1.5} Q${50 - ex} ${ey - 5} ${50 - ex + 4} ${ey + 1.5}" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="${50 + ex}" cy="${ey}" r="3.6" fill="${ink}"/>`,
  ][eyes];
  const my = cy + 8;
  const mouthSvg = [
    `<path d="M${50 - 5} ${my} Q50 ${my + 6} ${50 + 5} ${my}" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`,
    `<ellipse cx="50" cy="${my + 2}" rx="2.8" ry="3.2" fill="${ink}"/>`,
    `<path d="M${50 - 6} ${my} Q${50 - 3} ${my + 4} 50 ${my} Q${50 + 3} ${my + 4} ${50 + 6} ${my}" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<path d="M${50 - 6} ${my - 1} Q50 ${my + 10} ${50 + 6} ${my - 1}Z" fill="${ink}"/><path d="M${50 - 3} ${my + 4} Q50 ${my + 1.5} ${50 + 3} ${my + 4}" stroke="${hsl(h + 340, 80, 70)}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  ][mouth];
  const sparks = [
    '',
    `<circle cx="82" cy="20" r="3" fill="#fff" opacity=".8"/><circle cx="16" cy="30" r="2" fill="#fff" opacity=".7"/>`,
    `<path d="M80 16 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" fill="#fff" opacity=".85"/><circle cx="16" cy="34" r="2.4" fill="#fff" opacity=".7"/>`,
  ][sparkle];
  return `<svg viewBox="0 0 100 100" width="100%" height="100%" role="img" aria-label="Your profile picture" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bgA}"/><stop offset="1" stop-color="${bgB}"/></linearGradient><radialGradient id="${id}o" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${base}"/><stop offset="1" stop-color="${deep}"/></radialGradient><radialGradient id="${id}s"><stop offset="0" stop-color="${ink}" stop-opacity=".22"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></radialGradient></defs><rect width="100" height="100" fill="url(#${id}b)"/>${sparks}<ellipse cx="50" cy="${f(cy + tall + 7)}" rx="${f(wide * 0.8)}" ry="5" fill="url(#${id}s)"/><g class="av-f">${feature}<path d="${blob(pts)}" fill="url(#${id}o)"/><ellipse cx="${f(cx - wide * 0.35)}" cy="${f(cy - tall * 0.5)}" rx="8" ry="4.5" fill="#fff" opacity=".35" transform="rotate(-25 ${f(cx - wide * 0.35)} ${f(cy - tall * 0.5)})"/><circle cx="${50 - 17}" cy="${cy + 4}" r="4.2" fill="${cheek}" opacity=".55"/><circle cx="${50 + 17}" cy="${cy + 4}" r="4.2" fill="${cheek}" opacity=".55"/>${eyeSvg}${mouthSvg}</g></svg>`;
}
