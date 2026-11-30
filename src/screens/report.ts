import { AW, checkAwards } from '../core/awards';
import { avatarSvg, newSeed } from '../core/avatar';
import { I, esc } from '../core/dom';
import { mySubjects } from '../core/progress';
import { defineAction, defineScreen, render } from '../core/router';
import { S } from '../core/state';
import { conceptsOf, type TrackSubject } from '../data/concepts';
import { TRACKS } from '../data/curriculum';
import { plantingStreakText } from '../core/garden';

const isDone = (id: string): boolean => S.mastery[id] === 'mastered' || S.mastery[id] === 'inferred';
const isWeak = (id: string): boolean => S.mastery[id] === 'gap' || S.mastery[id] === 'shaky';

let editing = false;
const saveName = (v: string): void => {
  S.prof.name = v.replace(/[<>]/g, '').trim().slice(0, 20);
  editing = false;
  render();
};
defineAction('prof-edit', () => {
  editing = true;
  render();
  const inp = document.getElementById('pname') as HTMLInputElement | null;
  if (!inp) return;
  inp.focus(); inp.select();
  let done = false;
  const fin = (v: string | null): void => { if (done) return; done = true; if (v === null) { editing = false; render(); } else saveName(v); };
  inp.addEventListener('blur', () => fin(inp.value));
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); fin(inp.value); } else if (e.key === 'Escape') fin(null); });
});
defineAction('prof-shuffle', () => { S.prof.av = newSeed(); render(); });

/** One stat: flat coloured icon, big number, label. No box. */
const tile = (ic: string, c: number, n: string | number, label: string): string =>
  `<div class="stt"><span style="color:var(--c${c});display:inline-flex">${I(ic, 'lg')}</span><b>${n}</b><small class="mut">${label}</small></div>`;

/** A page section: heading, hairline above, content below. */
const sec = (title: string, body: string): string => `<section class="sec"><h3>${title}</h3>${body}</section>`;

/** Round progress ring with the score inside. */
function ring(p: number): string {
  const r = 52, c = 2 * Math.PI * r, off = c * (1 - p / 100);
  return `<svg viewBox="0 0 120 120" width="132" height="132" role="img" aria-label="Overall KOVA score ${p} out of 100"><circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--line)" stroke-width="12"/><circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--g)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 60 60)"/><text x="60" y="68" text-anchor="middle" font-size="30" font-weight="900" fill="var(--ink)">${p}</text></svg>`;
}

const topics = (names: string[], empty: string, star: boolean): string =>
  names.length ? `<ol class="ol">${names.map((n, i) => `<li><span class="ln">${star ? I('star', 'sm fill') : i + 1}</span><span>${esc(n)}</span></li>`).join('')}</ol>` : `<p class="mut" style="margin:0">${empty}</p>`;

defineScreen('report', () => {
  checkAwards(0);
  if (!S.prof.av) S.prof.av = newSeed();
  const subs = mySubjects();
  const all = subs.flatMap((s) => conceptsOf(s).map((m) => ({ m, done: isDone(m.id), weak: isWeak(m.id) })));
  const p = all.length ? Math.round(all.filter((x) => x.done).length / all.length * 100) : 0;
  const lv = Math.floor(S.xp / 100) + 1;
  const tot = AW.reduce((n, a) => n + a.t.length, 0), ern = AW.reduce((n, a) => n + a.t.filter((x) => a.v() >= x).length, 0);

  const wc = 'background:#ffffff26;border-color:#ffffff40;color:#fff';
  const nm = editing
    ? `<input type="text" id="pname" value="${esc(S.prof.name)}" maxlength="20" placeholder="Type your name" aria-label="Your name" autocomplete="off" style="width:100%;min-width:0;min-height:44px;border:0;border-bottom:3px solid #fff;background:transparent;color:#fff;font:inherit;font-size:26px;font-weight:900;padding:0;outline:none">`
    : `<h1 style="margin:0;color:#fff;font-size:30px;overflow-wrap:anywhere">${esc(S.prof.name || 'Guest learner')}</h1><button class="pen" data-a="prof-edit" aria-label="Edit your name">${I('pencil', 'sm')}</button>`;
  const hero = `<div class="hero ph"><div class="stack" style="gap:var(--s3);justify-items:center"><div style="width:112px;height:112px;border-radius:50%;overflow:hidden;border:4px solid #fff;box-shadow:0 6px 0 #0f6b32">${avatarSvg(S.prof.av)}</div><button class="btn sm" data-a="prof-shuffle" aria-label="New profile picture">${I('shuffle', 'sm')} New picture</button></div><div class="stack" style="gap:var(--s2);min-width:0;width:100%"><small>Your profile</small><div class="row ph-n" style="flex-wrap:nowrap;gap:var(--s2)">${nm}</div><div class="row ph-c"><span class="chip" style="${wc}">${I('star', 'sm fill')} Level ${lv}</span><button class="chip" data-go="park" data-garden-flash aria-label="${plantingStreakText(S.streak)}. Open KOVA School Park">${I('tree', 'sm')} ${plantingStreakText(S.streak)}</button></div><small class="pn">Name and picture stay on this device.</small></div></div>`;

  const stats = sec('Your numbers', `<div class="sts">${tile('tree', 2, S.aw.best, `Longest planting streak · day${S.aw.best === 1 ? '' : 's'}`)}${tile('bolt', 6, S.xp.toLocaleString('en-US'), 'Total XP')}${tile('medal', 1, S.aw.passed.length, 'Modules mastered')}${tile('trophy', 3, S.gp.toLocaleString('en-US'), 'Game points')}</div>`);

  const score = `<section class="sec" style="display:flex;align-items:center;gap:var(--s5);flex-wrap:wrap"><div style="flex:none">${ring(p)}</div><div class="stack" style="gap:var(--s2);flex:1;min-width:200px"><h3 style="margin:0">Overall KOVA score</h3><p class="mut" style="margin:0">${all.filter((x) => x.done).length} of ${all.length} modules understood across your tracks.</p><span class="chip g" style="justify-self:start">${I('award', 'sm fill')} ${ern} of ${tot} awards</span></div></section>`;

  const rows = subs.map((s: TrackSubject) => {
    const ms = conceptsOf(s), d = ms.filter((m) => isDone(m.id)).length, q = ms.length ? Math.round(d / ms.length * 100) : 0;
    return `<div class="stack" style="align-items:stretch;justify-items:stretch;width:100%;gap:6px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;width:100%"><b>${esc(TRACKS[s]?.title ?? s)}</b><small>${d} of ${ms.length} modules</small></div><div class="pb" role="img" aria-label="${q}% of ${esc(TRACKS[s]?.title ?? s)}"><i style="width:${q}%"></i></div></div>`;
  }).join('');
  const tracks = sec('Your tracks', `<div class="stack" style="align-items:stretch;justify-items:stretch;width:100%;gap:var(--s4)">${rows || '<p class="mut" style="margin:0">Start a track to see it here.</p>'}</div>`);

  const strong = all.filter((x) => x.done).sort((a, b) => b.m.tier - a.m.tier).slice(0, 5).map((x) => x.m.name);
  const revise = (all.filter((x) => x.weak).length ? all.filter((x) => x.weak) : all.filter((x) => !x.done)).slice(0, 4).map((x) => x.m.name);
  const focus = `<div class="two2">${sec('Strongest topics', topics(strong, 'Take the placement or pass a module check to see this.', true))}${sec('Topics to revise', topics(revise, 'All clear.', false))}</div>`;

  const badges = AW.map((a) => {
    const v = a.v(), ea = a.t.filter((x) => v >= x).length, nx = a.t.find((x) => v < x), allE = ea === a.t.length;
    const k = a.id + ':' + a.t[Math.max(0, ea - 1)], dt = ea ? S.aw.dates[k] : '', fr = S.aw.fresh.includes(k);
    const w = allE || !nx ? 100 : Math.round(v / nx * 100);
    const line = allE ? (a.t.length > 1 ? 'All levels earned' : 'Earned') : ea ? `Level ${ea} of ${a.t.length} · next at ${nx}` : `${v} of ${nx}`;
    const pips = a.t.length > 1 ? `<div class="row" style="gap:4px;justify-content:center">${a.t.map((_, i) => `<i style="width:18px;height:6px;border-radius:99px;background:${i < ea ? 'var(--gold)' : 'var(--line)'}"></i>`).join('')}</div>` : '';
    const face = ea ? `background:transparent;color:var(--c6);border:4px solid var(--gold)` : `background:transparent;color:var(--mut);border:4px solid var(--line)`;
    return `<div class="awd ${ea ? '' : 'lk'} ${fr ? 'pop' : ''}" style="display:grid;gap:var(--s2);justify-items:center;text-align:center;align-content:start;padding:var(--s2)"><span style="width:76px;height:76px;border-radius:50%;display:grid;place-items:center;${face}">${ea ? I(a.ic, 'lg') : '<img class="i lg asset-icon" src="/icons/lock.png" alt="" aria-hidden="true">'}</span><b>${a.n}</b><small class="mut">${a.d}</small>${pips}<div class="pb" style="width:100%" role="img" aria-label="${w}% towards this award"><i style="width:${w}%"></i></div><small>${line}${dt ? ' · ' + new Date(dt + 'T12:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : ''}</small></div>`;
  }).join('');
  S.aw.fresh = [];

  return `<div class="stack" style="justify-items:stretch;gap:var(--s6);max-width:880px;margin:0 auto">${hero}${score}${tracks}${stats}${focus}${sec('Awards', `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:var(--s4)">${badges}</div>`)}</div>`;
});
