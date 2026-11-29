import { AW, checkAwards } from '../core/awards';
import { I, esc } from '../core/dom';
import { mySubjects } from '../core/progress';
import { defineScreen } from '../core/router';
import { S } from '../core/state';
import { conceptsOf } from '../data/concepts';

defineScreen('report', () => {
  checkAwards(0);
  const subs = mySubjects();
  const all = subs.flatMap((s) => conceptsOf(s).map((m) => ({ m, done: S.mastery[m.id] === 'mastered' || S.mastery[m.id] === 'inferred', weak: S.mastery[m.id] === 'gap' || S.mastery[m.id] === 'shaky' })));
  const p = all.length ? Math.round(all.filter((x) => x.done).length / all.length * 100) : 0;
  const tot = AW.reduce((n, a) => n + a.t.length, 0), ern = AW.reduce((n, a) => n + a.t.filter((x) => a.v() >= x).length, 0);
  const cards = AW.map((a) => {
    const v = a.v(), ea = a.t.filter((x) => v >= x).length, nx = a.t.find((x) => v < x), allE = ea === a.t.length;
    const k = a.id + ':' + a.t[Math.max(0, ea - 1)], dt = ea ? S.aw.dates[k] : '', fr = S.aw.fresh.includes(k);
    const w = allE || !nx ? 100 : Math.round(v / nx * 100);
    const line = allE ? (a.t.length > 1 ? 'All levels earned' : 'Earned') : ea ? `Level ${ea} of ${a.t.length} · next at ${nx}` : `${v} of ${nx}`;
    return `<div class="card awd ${ea ? '' : 'lk'} ${fr ? 'pop' : ''}"><div class="row" style="flex-wrap:nowrap;gap:0"><span class="ico2">${I(a.ic, 'lg')}</span><div><b>${a.n}</b><br><small>${a.d}</small></div></div><div class="pb" role="img" aria-label="${w}% towards this award"><i style="width:${w}%"></i></div><div class="row" style="justify-content:space-between"><small>${line}</small><small>${dt ? 'Earned ' + new Date(dt + 'T12:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : 'Locked'}</small></div></div>`;
  }).join('');
  S.aw.fresh = [];
  const strong = all.filter((x) => x.done).sort((a, b) => b.m.tier - a.m.tier).slice(0, 5).map((x) => esc(x.m.name)).join(', ') || 'Take the placement or pass a module check to see this';
  const revise = (all.filter((x) => x.weak).length ? all.filter((x) => x.weak) : all.filter((x) => !x.done)).slice(0, 3).map((x) => esc(x.m.name)).join(', ') || 'All clear';
  const best = S.aw.best;
  return `<h2>Report card</h2><div class="grid3"><div class="card"><small>Longest streak</small><div class="stat">${best}<small> day${best === 1 ? '' : 's'}</small></div></div><div class="card"><small>Modules mastered</small><div class="stat">${S.aw.passed.length}</div></div><div class="card"><small>Awards earned</small><div class="stat">${ern}<small> of ${tot}</small></div></div></div>
<div class="grid3"><div class="card"><small>Overall KOVA score</small><div class="big">${p}</div><div class="pb"><i style="width:${p}%"></i></div></div><div class="card"><h3>Strongest topics</h3><p class="mut">${strong}</p></div><div class="card"><h3>Topics to revise</h3><p class="mut">${revise}</p></div></div>
<h2>Awards</h2><div class="grid3">${cards}</div>`;
});
