import { I, K } from '../core/dom';
import { defineScreen } from '../core/router';
import { S } from '../core/state';

const back = (): string => (S.goal ? 'menu' : 'welcome');

defineScreen('welcome', () => `<section class="center">${K()}<h1>kova <span>school</span></h1><p class="mut">Free learning that adapts to you.</p><div class="stack"><button class="btn lg" data-go="onb">Start learning as guest</button><button class="btn ghost lg" disabled>Continue with Google</button><small>Google sign-in arrives with Firebase. Guests need no account, and progress stays on this device.</small></div>
<div class="row" style="justify-content:center"><button class="link" data-go="parent">Parent / Guardian</button><button class="link" data-go="schools">For Schools</button><button class="link" data-go="privacy">Privacy</button><button class="link" data-go="guide">Style guide</button></div>
<label style="width:200px">${I('globe', 'sm')} Language<select aria-label="Language"><option>English</option><option>Français</option><option>العربية</option><option>Español</option><option>Português</option></select></label><small>More languages are coming soon.</small></section>`);

defineScreen('privacy', () => `<h2>Privacy &amp; safety</h2><div class="grid3">${([
  ['user', 'Guest first', 'No email, name, birth date or location needed. Progress stays on your device.'],
  ['shield', 'Children', 'Cloud profiles for children stay off until verified guardian consent exists. A Google login alone is not consent.'],
  ['camera', 'Photos of working', 'Keep faces and names out of the photo. Photos never leave this device.'],
  ['users', 'No public profiles', 'No direct messages. Community notes are reviewed before others see them.'],
] as const).map(([i, t, d]) => `<div class="card"><span class="ico tile" style="width:48px;padding:0;border:0;box-shadow:none;justify-content:center;height:48px;background:var(--gl);color:var(--g)">${I(i)}</span><h3>${t}</h3><p class="mut">${d}</p></div>`).join('')}</div>`);

defineScreen('parent', () => `<section class="stack" style="margin:auto;max-width:560px;gap:16px"><h2>Parent / Guardian</h2><p class="mut">A child account needs verified guardian consent and a legally reviewed process. That is not built yet, so children can learn as guests with nothing sent anywhere.</p><button class="btn lg" data-go="onb">Start as guest</button><button class="link" data-go="welcome">Back</button></section>`);

defineScreen('schools', () => `<section class="stack" style="margin:auto;max-width:560px;gap:16px"><h2>Bring KOVA to your school</h2><p class="mut">Curriculum-aligned learning, diagnostics, learning tracks, progress reports and AI-supported practice, designed for low-connectivity settings.</p><a class="btn lg" href="mailto:hibytemojo@gmail.com?subject=KOVA%20SCHOOL%20Partnership%20Enquiry&body=School%20name%3A%0ACountry%3A%0ALearners%3A">${I('mail')} Email hibytemojo@gmail.com</a><button class="link" data-go="${back()}">Back</button></section>`);

defineScreen('guide', () => `<h2>Style guide</h2><div class="grid3"><div class="card"><h3>Colour</h3>${([
  ['Primary', 'var(--g)', 'var(--onG)'], ['Primary dark', 'var(--gd)', '#fff'], ['Primary tint', 'var(--gl)', 'var(--ink)'],
  ['Gold (XP, current)', 'var(--gold)', '#2b1c00'], ['Flame (streak)', 'var(--flame)', '#fff'], ['Error', 'var(--bad)', '#fff'],
] as const).map((c) => `<div class="sw" style="background:${c[1]};color:${c[2]}">${c[0]}</div>`).join('')}<small>Text on primary meets 4.5:1 in both themes.</small></div>
<div class="card"><h3>Type · Nunito</h3><h1 style="font-size:40px">Display 40</h1><h2>Title 24</h2><h3>Heading 20</h3><p>Body 16</p><small>Caption 14</small></div>
<div class="card"><h3>Spacing &amp; shape</h3><p class="mut">8px grid: 4, 8, 12, 16, 24, 32, 48. Radius 12 / 16 / 24. 2px borders. Buttons sit on a 4px “press” shadow.</p><div class="row"><button class="btn sm">Primary</button><button class="btn ghost sm">Secondary</button><button class="btn sm" disabled>Disabled</button></div></div>
<div class="card"><h3>Icons · outline, 24px, 2px stroke</h3><div class="row">${['home', 'book', 'target', 'bot', 'chart', 'shield', 'school', 'user', 'users', 'play', 'video', 'lock', 'check', 'flame', 'bolt', 'star', 'camera', 'search', 'globe', 'cap', 'file', 'mail', 'trophy', 'bulb', 'shuffle'].map((i) => I(i)).join('')}</div><small>No emoji. Swap these for Flaticon SVGs in the build.</small></div>
<div class="card"><h3>Motion</h3><p class="mut">Short (150–400ms) feedback: press-down, pulse on next step, shake on wrong, confetti on pass. All motion stops for “reduce motion”.</p></div><div class="card"><h3>Accessibility</h3><p class="mut">Visible gold focus ring, 44px+ touch targets, labels on every control, RTL-ready layout.</p></div></div><button class="link" data-go="${back()}">Back</button>`);
