import './styles/kova.css';
import { $ } from './core/dom';
import { toast } from './core/dom';
import { load } from './core/state';
import { render, wire } from './core/router';
import { setBackend, warmUp } from './ai/hybrid';
import { probeDevice } from './ai/stats';
import './screens/static';
import './screens/onboarding';
import './screens/home';
import './screens/learn';
import './screens/report';
import './screens/quiz';
import './screens/tutor';
import './screens/game';
import { mountAiStatus } from './screens/aistatus';
import { mountInstall } from './screens/install';
import { initTheme, mountProfile } from './screens/profile';
import { armMusic } from './core/music';
import { mountVoice } from './core/voice';
import { setAskHandler } from './screens/explain';
import { applySavedLanguage, openFirstRunLanguageModal } from './screens/languagePicker';
import { leaveQuizThen, quizOpen } from './screens/quiz';
import { seedChat } from './screens/tutor';
import { startGardenTracking } from './core/garden';
import './screens/park';

setAskHandler((q, picked) => { const go_ = (): void => seedChat(q, picked); if (quizOpen()) leaveQuizThen(go_); else go_(); });
load();
applySavedLanguage();
startGardenTracking();
wire();
mountAiStatus();
mountInstall();
mountVoice();
void probeDevice();
// Chrome needs a user gesture to start the on-device model download: do it on the first click.
document.addEventListener('click', () => { void warmUp(); }, { once: true, capture: true });

// Theme: saved choice, otherwise follow the device; the switch lives in the profile menu.
initTheme();
mountProfile();
armMusic();
$('#search')?.addEventListener('focus', () => toast('Search is coming soon'));

render();
openFirstRunLanguageModal();
// Dev-only hook for browser tests: lets a test plug in a fake AI backend. Stripped from production builds (only `dev` and `--mode preview` keep it).
if (import.meta.env.DEV || import.meta.env.MODE === 'preview') (window as unknown as { __kovaAI?: unknown }).__kovaAI = setBackend;
