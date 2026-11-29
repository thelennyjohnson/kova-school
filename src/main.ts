import './styles/kova.css';
import { $ } from './core/dom';
import { toast } from './core/dom';
import { load } from './core/state';
import { render, wire } from './core/router';
import { warmUp } from './ai/hybrid';
import './screens/static';
import './screens/onboarding';
import './screens/home';
import './screens/learn';
import './screens/report';
import './screens/quiz';

load();
wire();
// Chrome needs a user gesture to start the on-device model download: do it on the first click.
document.addEventListener('click', () => { void warmUp(); }, { once: true, capture: true });

// Theme: follow the device, toggle with the nav button (same behaviour as v4).
document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light';
$('#th')?.addEventListener('click', () => {
  document.documentElement.dataset.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  render();
});
$('#search')?.addEventListener('focus', () => toast('Search is coming soon'));

render();
