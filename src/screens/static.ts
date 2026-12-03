import { esc, I } from '../core/dom';
import { languageFor } from '../core/languages';
import { isReturning } from '../core/leave';
import { defineAction, defineScreen, go } from '../core/router';
import { S } from '../core/state';

/** Continue as guest: a returning learner goes straight to the dashboard, a new one starts onboarding. */
defineAction('guest', () => go(isReturning(S) ? 'menu' : 'onb'));

const back = (): string => (S.goal ? 'menu' : 'welcome');

/** Decorative drifting maths, physics and geometry on the landing page. Pure and fixed (no randomness), so every visit looks the same.
 *  Each item enters, sharpens, then drifts off across the screen while turning. Text uses plain glyphs, no emoji.
 *  [content, left vw, top vh, size px, seconds, delay s, travel x vw, travel y vh, turn deg, colour token]. */
const SVG = (d: string): string => `<svg viewBox="0 0 48 48" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`;
const SHAPES = {
  triangle: SVG('<path d="M24 6 L44 40 H4 Z"/>'),
  semicircle: SVG('<path d="M4 34 A20 20 0 0 1 44 34 Z"/>'),
  cube: SVG('<path d="M24 4 L42 14 V34 L24 44 L6 34 V14 Z"/><path d="M6 14 L24 24 L42 14"/><path d="M24 24 V44"/>'),
  protractor: SVG('<path d="M3 38 A21 21 0 0 1 45 38 Z"/><path d="M15 38 A9 9 0 0 1 33 38"/><path d="M24 38 V31 M9 30 L13 33 M39 30 L35 33 M14 20 L17.5 24 M34 20 L30.5 24"/>'),
  compass: SVG('<circle cx="24" cy="7" r="3"/><path d="M24 10 L10 43 M24 10 L38 43 M16.5 28 H31.5"/><path d="M9 43 L11 43"/>'),
  circle: SVG('<circle cx="24" cy="24" r="19"/><path d="M24 24 H43"/><circle cx="24" cy="24" r="1.5"/>'),
  rightTriangle: SVG('<path d="M6 40 V8 L42 40 Z"/><path d="M6 31 H15 V40"/>'),
};
const DRIFT: [string, number, number, number, number, number, number, number, number, string][] = [
  ['π', 4, 8, 64, 34, -4, 70, 30, 200, 'g'],
  ['E = mc²', 70, 4, 34, 40, -22, -60, 38, -35, 'c3'],
  [SHAPES.triangle, 88, 30, 64, 36, -10, -75, 40, 300, 'c2'],
  ['½ + ¼ = ¾', 2, 44, 30, 44, -30, 80, -12, 25, 'c1'],
  [SHAPES.protractor, 78, 68, 78, 38, -6, -65, -40, -140, 'c5'],
  ['a² + b² = c²', 18, 90, 30, 46, -16, 70, -55, -20, 'g'],
  ['F = ma', 56, 84, 38, 34, -26, -50, -60, 30, 'c4'],
  [SHAPES.cube, 38, 2, 64, 42, -12, 20, 70, 260, 'c1'],
  ['√x', 24, 22, 52, 32, -2, 55, 45, -180, 'c2'],
  [SHAPES.compass, 6, 74, 72, 40, -18, 60, -50, 120, 'c3'],
  ['A = πr²', 92, 52, 32, 48, -34, -85, -10, -25, 'c3'],
  [SHAPES.semicircle, 46, 50, 60, 37, -20, -40, -45, -300, 'g'],
  ['sin θ', 60, 40, 36, 41, -8, 40, 50, 35, 'c5'],
  [SHAPES.rightTriangle, 30, 66, 58, 45, -14, 50, -40, 170, 'c4'],
  ['Σ', 84, 90, 60, 39, -24, -70, -75, 330, 'c1'],
  [SHAPES.circle, 12, 38, 56, 43, -28, 45, 55, -240, 'c2'],
];
export function driftHtml(): string {
  const items = DRIFT.map(([c, x, y, sz, dur, dl, dx, dy, r, col]) =>
    `<span style="left:${x}vw;top:${y}vh;font-size:${sz}px;color:var(--${col});animation-duration:${dur}s;animation-delay:${dl}s;--dx:${dx}vw;--dy:${dy}vh;--r:${r}deg">${c}</span>`).join('');
  return `<div class="drift" aria-hidden="true">${items}</div>`;
}

const GOOGLE_G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

defineScreen('welcome', () => {
  const language = languageFor(S.lang || 'en');
  return `${driftHtml()}<section class="center"><img class="masc" src="/kova-logo.png" alt="KOVA, the learning octopus"><h1>kova <span>school</span></h1><p class="mut">Free learning that adapts to you.</p><div class="stack"><button class="btn lg" data-a="guest">Continue as guest</button><button class="gbtn" data-toast="Google sign-in is coming soon. Continue as guest for now.">${GOOGLE_G}Continue with Google</button></div>
<div class="row" style="justify-content:center"><button class="link" data-go="parent">Parent / Guardian</button><button class="link" data-go="schools">For Schools</button><button class="link" data-go="privacy">Privacy</button></div>
<button class="link welcome-language" data-a="language-open" aria-haspopup="dialog">${I('globe', 'sm')}<span>Language</span><span> · ${esc(language.nativeName)} · </span><span>Change</span></button></section>`;
});

defineScreen('privacy', () => `<h2>Privacy &amp; safety</h2><div class="grid3">${([
  ['user', 'Guest first', 'No email, name, birth date or location needed. Progress and active learning time stay on your device.'],
  ['shield', 'Children', 'Cloud profiles for children stay off until verified guardian consent exists. A Google login alone is not consent.'],
  ['camera', 'Photos of working', 'Photos stay on this device unless you tap Send to share one with KOVA Cloud AI for analysis. Keep faces and names out of photos.'],
  ['users', 'No public profiles', 'No direct messages. Community notes are reviewed before others see them.'],
] as const).map(([i, t, d]) => `<div class="card"><span class="ico tile" style="width:48px;padding:0;border:0;box-shadow:none;justify-content:center;height:48px;background:var(--gl);color:var(--g)">${I(i)}</span><h3>${t}</h3><p class="mut">${d}</p></div>`).join('')}</div>`);

defineScreen('parent', () => `<section class="stack" style="margin:auto;max-width:560px;gap:16px"><h2>Parent / Guardian</h2><p class="mut">A child account needs verified guardian consent and a legally reviewed process. That is not built yet, so children can learn as guests with nothing sent anywhere.</p><button class="btn lg" data-go="onb">Start as guest</button><button class="link" data-go="welcome">Back</button></section>`);

defineScreen('schools', () => `<section class="stack" style="margin:auto;max-width:560px;gap:16px"><h2>Bring KOVA to your school</h2><p class="mut">Curriculum-aligned learning, diagnostics, learning tracks, progress reports and AI-supported practice, designed for low-connectivity settings.</p><a class="btn lg" href="mailto:hibytemojo@gmail.com?subject=KOVA%20SCHOOL%20Partnership%20Enquiry&body=School%20name%3A%0ACountry%3A%0ALearners%3A">${I('mail')} Email hibytemojo@gmail.com</a><button class="link" data-go="${back()}">Back</button></section>`);

defineScreen('guide', () => `<h2>Style guide</h2><div class="grid3"><div class="card"><h3>Colour</h3>${([
  ['Primary', 'var(--g)', 'var(--onG)'], ['Primary dark', 'var(--gd)', '#fff'], ['Primary tint', 'var(--gl)', 'var(--ink)'],
  ['Gold (XP, current)', 'var(--gold)', '#2b1c00'], ['Tree (planting streak)', 'var(--g)', '#fff'], ['Error', 'var(--bad)', '#fff'],
] as const).map((c) => `<div class="sw" style="background:${c[1]};color:${c[2]}">${c[0]}</div>`).join('')}<small>Text on primary meets 4.5:1 in both themes.</small></div>
<div class="card"><h3>Type · Nunito</h3><h1 style="font-size:40px">Display 40</h1><h2>Title 24</h2><h3>Heading 20</h3><p>Body 16</p><small>Caption 14</small></div>
<div class="card"><h3>Spacing &amp; shape</h3><p class="mut">8px grid: 4, 8, 12, 16, 24, 32, 48. Radius 12 / 16 / 24. 2px borders. Buttons sit on a 4px “press” shadow.</p><div class="row"><button class="btn sm">Primary</button><button class="btn ghost sm">Secondary</button><button class="btn sm" disabled>Disabled</button></div></div>
<div class="card"><h3>Icons · outline, 24px, 2px stroke</h3><div class="row">${['home', 'book', 'target', 'bot', 'chart', 'shield', 'school', 'user', 'users', 'play', 'video', 'lock', 'check', 'tree', 'bolt', 'star', 'camera', 'search', 'globe', 'cap', 'file', 'mail', 'trophy', 'bulb', 'shuffle'].map((i) => I(i)).join('')}</div><small>No emoji. Swap these for Flaticon SVGs in the build.</small></div>
<div class="card"><h3>Motion</h3><p class="mut">Short (150–400ms) feedback: press-down, pulse on next step, shake on wrong, confetti on pass. All motion stops for “reduce motion”.</p></div><div class="card"><h3>Accessibility</h3><p class="mut">Visible gold focus ring, 44px+ touch targets, labels on every control, RTL-ready layout.</p></div></div><button class="link" data-go="${back()}">Back</button>`);
