import { avatarSvg } from '../core/avatar';
import { I, esc } from '../core/dom';
import { daysText, lessonsToday, moduleDays } from '../core/plan';
import { lessonsDone, nextLesson, remaining, resumeSubject, windowOf } from '../core/progress';
import { defineAction, defineScreen, render } from '../core/router';
import { S } from '../core/state';
import { concept, conceptsOf } from '../data/concepts';
import { TRACKS } from '../data/curriculum';
import { lessonCount } from '../data/lessons';
import { installCardHtml } from './install';
import { plantingStreakText } from '../core/garden';

const DAY = 864e5;

/** Days from today to an ISO date (YYYY-MM-DD), by calendar day; negative when it has passed. */
export function daysUntil(iso: string, now: Date = new Date()): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const a = Date.UTC(+(m[1] as string), +(m[2] as string) - 1, +(m[3] as string));
  const b = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((a - b) / DAY);
}

const fmt = (iso: string): string => new Date(iso + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

/** "Upcoming tests": the real exam date from onboarding / this card, or an honest empty state. */
function testsCard(): string {
  const d = S.f.date ? daysUntil(S.f.date) : null;
  const input = `<label>Test date<input type="date" value="${esc(S.f.date)}" data-change="settest"></label>`;
  let body: string;
  if (S.cfm === 'date') body = `<div class="form">${input}</div>`;
  else if (d === null) body = `<p class="mut">No tests added yet.</p><button class="btn ghost sm" data-a="add-test">Add a test date</button>`;
  else {
    const when = d > 1 ? `${d} days left` : d === 1 ? 'Tomorrow' : d === 0 ? 'Today' : 'Date passed';
    body = `<p>${esc(S.f.exam)} exam<br><small>${fmt(S.f.date)} · ${when}</small></p><button class="btn ghost sm" data-a="add-test">Change date</button>`;
  }
  return `<div class="card"><h3>Upcoming tests</h3>${body}</div>`;
}

defineAction('add-test', () => { S.cfm = 'date'; render(); });
defineAction('settest', (el) => { S.f.date = (el as HTMLInputElement).value; S.cfm = ''; render(); });

defineScreen('menu', () => {
  const sub = resumeSubject(), w = windowOf(sub), t = TRACKS[sub].title, lf = remaining(sub), n = conceptsOf(sub).length;
  const now = w.now, c = now ? concept(now.id) : undefined;
  const lv = Math.floor(S.xp / 100) + 1;
  const tl = S.f.exam && S.goal === 'exam' ? S.f.exam + ' prep' : S.goal === 'school' ? S.f.year + ', ' + S.f.country : 'Self-paced';
  const L = now ? lessonCount(now.id) : 0, done = now ? lessonsDone(now.id) : 0;
  const seg = (on: (k: number) => boolean): string => Array.from({ length: L || n }, (_, k) => `<i class="${on(k) ? 'on' : ''}"></i>`).join('');
  const hero = now && c
    ? `<small>THIS WEEK</small><h2 style="font-size:28px">${esc(c.name)}</h2><small>${t} · Lesson ${nextLesson(now.id)} of ${L} · ${daysText(moduleDays(L, S.mins))} at ${S.mins} min a day</small><div class="cl">${I('cap', 'sm')}<span>${lf} module${lf > 1 ? 's' : ''} left in your plan</span></div><div class="seg" role="img" aria-label="${done} of ${L} lessons complete">${seg((k) => k < done)}</div><div class="rw"><button class="btn" data-a="resume" data-c="${now.id}">Resume ${I('arrow', 'sm')}</button><span class="rs">${I('award', 'sm fill')}<span>Get a KOVA completion certificate<br>Not an accredited qualification</span></span></div>`
    : `<small>${t.toUpperCase()}</small><h2 style="font-size:28px">Certificate ready</h2><div class="cl">${I('cap', 'sm')}<span>All ${n} modules understood</span></div><div class="seg" role="img" aria-label="All modules complete">${seg(() => true)}</div><div class="rw"><button class="btn" data-a="open-cert" data-s="${sub}">View ${I('arrow', 'sm')}</button><span class="rs">${I('award', 'sm fill')}<span>Your KOVA completion certificate<br>Not an accredited qualification</span></span></div>`;
  const T: Array<[string, string, string, string]> = [
    ['tracks', 'My tracks', 'Courses and progress', 'data-go="tracks"'],
    ['kova-ai', 'KOVA AI', 'Practise and get explanations', 'data-go="tutor"'],
    ['report', 'Report card', 'Scores and gaps', 'data-go="report"'],
    ['community', 'Community notes', 'Reviewed by moderators', 'data-toast="Community notes are coming soon"'],
    ['privacy', 'Privacy & safety', 'How we protect you', 'data-go="privacy"'],
    ['schools', 'For schools', 'Partner with KOVA', 'data-go="schools"'],
  ];
  const tiles = T.map((x, k) => { const a = [1, 3, 2, 4, 5, 6][k]; return `<button class="tile" style="--ac:var(--c${a});--ta:var(--c${a}t)" ${x[3]}><span class="ico">${I(x[0], 'lg')}</span><span><b>${x[1]}</b><small>${x[2]}</small></span></button>`; }).join('');
  const task = lf && c ? `Do about ${lessonsToday(S.mins)} lesson${lessonsToday(S.mins) === 1 ? '' : 's'} of ${esc(c.name)} (${S.mins} min). Pass the module check for +50 XP.` : 'Every module is complete. Review any module to keep it fresh.';
  return `<div class="menu"><div class="mcol"><div class="hero"><div class="mcol" style="gap:12px">${hero}</div><img class="masc" src="/kova-logo.png" alt="KOVA, the learning octopus"></div>
<div class="tiles">${tiles}</div>${installCardHtml()}</div>
<div class="mcol"><div class="card"><div class="row"><span style="width:56px;height:56px;border-radius:50%;overflow:hidden;flex:none;display:block">${avatarSvg(S.prof.av || 1)}</span><div><b>${esc(S.prof.name || 'Guest learner')}</b><br><small>${tl}</small></div></div><div class="xpb"><div class="row" style="justify-content:space-between"><b>Level ${lv}</b><small>${S.xp % 100} / 100 XP</small></div><div class="pb"><i style="width:${S.xp % 100}%"></i></div></div><div class="row"><button class="chip garden-streak" data-go="park" data-garden-flash aria-label="${plantingStreakText(S.streak)}. Open KOVA School Park">${I('tree', 'sm')}<span data-garden-streak>${plantingStreakText(S.streak)}</span></button><span class="chip g">${I('bolt', 'sm fill')}${S.xp} XP</span></div>${S.aw.latest ? `<div class="lat"><span class="ico2">${I(S.aw.latest.ic)}</span><span><small>Latest award</small><br><b>${S.aw.latest.n}</b></span></div>` : ''}</div>
<div class="card"><h3>Today’s task</h3><p class="mut">${task}</p><div class="pb"><i style="width:${Math.min(100, S.xp % 100 * 2)}%"></i></div></div>
<div class="card"><h3>Millionaire</h3><p class="mut">A quick quiz game. Win points with 50:50, Ask KOVA AI and Skip.</p><div class="row"><button class="btn sm" data-go="game">${I('trophy', 'sm')} Play</button><small>${S.gp.toLocaleString('en-US')} points</small></div></div>
${testsCard()}</div></div>`;
});
