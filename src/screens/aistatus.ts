import { esc, I } from '../core/dom';
import { defineAction, onRender } from '../core/router';
import { aiEnabled, warmUp } from '../ai/hybrid';
import { onPwa } from '../core/pwa';
import { offlineRowHtml } from './install';
import {
  answered, avgMs, deviceShare, getDevice, getLast, getSession, getTotal, onStats, resetTotals, sum, TASK_LABEL, TASKS,
  type Counts, type Totals,
} from '../ai/stats';

/**
 * Footer "AI status" button and its insights modal.
 * Everything shown here comes from `ai/stats.ts` (what the Firebase AI Logic SDK reported); nothing is estimated.
 * Reuses v4 classes only: `.chip`, `.xm/.xd/.xr` (modal), `.pb` (bar), `.mut`, `.btn`, `.row`.
 */
export type Kind = 'off' | 'device' | 'cloud' | 'fallback' | 'ready' | 'loading';
export interface Active { kind: Kind; text: string; icon: string }

const pct = (p: number): number => Math.round(p * 100);
const secs = (ms: number): string => `${(ms / 1000).toFixed(1)} s`;
const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;

/** What KOVA is using right now, in plain words. Pure (state in, label out). */
export function activeSource(enabled: boolean): Active {
  if (!enabled) return { kind: 'off', text: 'Offline bank', icon: 'book' };
  const l = getLast(), d = getDevice();
  if (l?.source === 'on_device') return { kind: 'device', text: 'On device', icon: 'shield' };
  if (l?.source === 'in_cloud') return { kind: 'cloud', text: 'Cloud', icon: 'globe' };
  if (l) return { kind: 'fallback', text: 'Offline bank', icon: 'book' };
  if (d.status === 'downloading') return { kind: 'loading', text: `Downloading ${pct(d.progress)}%`, icon: 'bot' };
  if (d.status === 'ready') return { kind: 'ready', text: 'On device ready', icon: 'shield' };
  return { kind: 'ready', text: 'Ready', icon: 'bot' };
}

export function footerHtml(enabled = aiEnabled()): string {
  const a = activeSource(enabled), c = sum(getSession());
  const counts = answered(c) ? ` · ${c.on_device} on device, ${c.in_cloud} cloud` : '';
  return `<button class="chip" data-a="ai-open" aria-haspopup="dialog" aria-label="AI status: ${esc(a.text)}${esc(counts)}. Open details">${I(a.icon, 'sm')} <span>AI status: <b>${esc(a.text)}</b>${esc(counts)}</span></button>`;
}

function lead(enabled: boolean, c: Counts): string {
  if (!enabled) return 'AI keys are not set in this build, so KOVA is using its offline question bank and stored lessons. Everything still works.';
  if (!answered(c) && !c.fallback) return 'No AI answer yet in this session. Ask the tutor a question or start a practice to see which source is used.';
  if (c.on_device && !c.in_cloud) return 'Every AI answer so far was written on this device.';
  if (c.in_cloud && !c.on_device) return 'Every AI answer so far came from the cloud. The on-device model is not available on this device yet.';
  if (answered(c)) return 'KOVA is mixing both: it uses the on-device model when it can and the cloud when it must.';
  return 'The AI could not answer, so KOVA used its offline bank. You can keep learning.';
}

function deviceCard(enabled: boolean): string {
  const d = getDevice();
  let msg: string, bar = '';
  if (d.status === 'ready') msg = 'Ready. Answers can be written on this device.';
  else if (d.status === 'downloading') { msg = `Downloading the model… ${pct(d.progress)}%`; bar = `<div class="pb" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct(d.progress)}"><i style="width:${pct(d.progress)}%"></i></div>`; }
  else if (d.status === 'unavailable') msg = d.supported ? 'Not available on this device right now. KOVA uses the cloud instead.' : 'This browser cannot run it. Chrome on a computer can. KOVA uses the cloud instead.';
  else msg = d.supported ? 'Not downloaded yet. It is a one-time download, best on Wi-Fi.' : 'This browser cannot run it. Chrome on a computer can. KOVA uses the cloud instead.';
  const btn = d.status === 'idle' && d.supported && enabled ? `<button class="btn sm" data-a="ai-warm">${I('bolt', 'sm')} Download on-device model</button>` : '';
  return `<div class="xr"><b>${I('shield', 'sm')} On-device model</b><small class="mut">Gemini Nano in Chrome</small><span>${esc(msg)}</span>${bar}${btn}</div>`;
}

function splitBar(c: Counts): string {
  const n = answered(c);
  if (!n) return '';
  return `<div class="pb" role="img" aria-label="${deviceShare(c)} percent of AI answers were written on the device"><i style="width:${deviceShare(c)}%"></i></div><small class="mut">${deviceShare(c)}% of AI answers were written on this device.</small>`;
}

function featureRows(t: Totals): string {
  const rows = TASKS.filter((k) => answered(t.by[k]) || t.by[k].fallback).map((k) => {
    const c = t.by[k];
    return `<div class="frow"><b>${esc(TASK_LABEL[k])}</b><span class="chips"><span class="chip g">${c.on_device} on device</span><span class="chip">${c.in_cloud} cloud</span>${c.fallback ? `<span class="chip">${c.fallback} offline bank</span>` : ''}</span></div>`;
  });
  return rows.length ? rows.join('') : '<small class="mut">No AI features used yet. Ask the tutor or start a practice.</small>';
}

/** The three-step path KOVA tries for every AI request; the step in use right now is highlighted. */
function pathHtml(a: Active): string {
  const on = a.kind === 'device' ? 0 : a.kind === 'cloud' ? 1 : a.kind === 'off' || a.kind === 'fallback' ? 2 : -1;
  const steps: [string, string][] = [['On device', 'Gemini Nano in Chrome. Private, no data used.'], ['Cloud', 'Gemini 3.5 Flash-Lite via Firebase AI Logic.'], ['Offline bank', '470 questions and stored lessons. Always works.']];
  return `<ol class="path" aria-label="How KOVA chooses a source">${steps.map(([t, d], n) => `<li${n === on ? ' class="on" aria-current="true"' : ''}><em>${n + 1}${n === on ? ' · in use now' : ''}</em><b>${t}</b><span>${d}</span></li>`).join('')}</ol>`;
}

export function modalBody(enabled = aiEnabled()): string {
  const a = activeSource(enabled), s = getSession(), c = sum(s), all = sum(getTotal()), l = getLast();
  const last = l ? `Last answer: ${esc(TASK_LABEL[l.task].toLowerCase())}, ${l.source ? esc(l.source === 'on_device' ? 'on device' : 'cloud') : 'offline bank'}${l.source ? `, ${secs(l.ms)}` : ''}.` : '';
  const timing = [avgMs(s, 'on_device') ? `on device ${secs(avgMs(s, 'on_device'))}` : '', avgMs(s, 'in_cloud') ? `cloud ${secs(avgMs(s, 'in_cloud'))}` : ''].filter(Boolean).join(' · ');
  const kept = c.on_device ? `<small class="mut">${plural(c.on_device, 'answer was', 'answers were')} written on this device, so what the learner typed for ${c.on_device === 1 ? 'it' : 'them'} was not sent to a server.</small>` : '';
  const heroCls = a.kind === 'cloud' ? 'cloud' : a.kind === 'off' || a.kind === 'fallback' ? 'off' : 'dev';
  return `<div class="hero2 ${heroCls}"><span class="aico">${I(a.icon)}</span><div><span class="lbl">Right now</span><b>${esc(a.text)}</b><small>${esc(lead(enabled, c))}</small>${last ? `<small>${last}</small>` : ''}</div></div>
<div class="asec"><span class="lbl">How KOVA chooses</span>${pathHtml(a)}</div>
<div class="asec"><span class="lbl">This session</span><div class="atiles"><div class="tile2 d"><strong>${c.on_device}</strong><small>${c.on_device === 1 ? 'answer' : 'answers'} on device</small></div><div class="tile2 c"><strong>${c.in_cloud}</strong><small>${c.in_cloud === 1 ? 'answer' : 'answers'} from the cloud</small></div><div class="tile2 o"><strong>${c.fallback}</strong><small>offline bank ${c.fallback === 1 ? 'use' : 'uses'}</small></div></div>${splitBar(c)}${timing ? `<small class="mut">Average speed: ${esc(timing)}</small>` : ''}${kept}</div>
<div class="atwo">${deviceCard(enabled)}${offlineRowHtml()}</div>
<div class="asec"><span class="lbl">By feature</span><div class="card2">${featureRows(getSession())}</div></div>
<div class="proof"><div>${I('check', 'sm')}<span>The source label comes from the Firebase AI Logic SDK (<code>inferenceSource</code>), never guessed.</span></div><div>${I('check', 'sm')}<span>Maths answers are always checked by KOVA, not by the AI.</span></div><div>${I('check', 'sm')}<span>All time on this device: ${all.on_device} on device, ${all.in_cloud} cloud.</span></div></div>`;
}

/* ---------- mount, modal ---------- */

const $m = (): HTMLElement | null => document.getElementById('aim');
let opener: HTMLElement | null = null;

function refresh(): void {
  const f = document.getElementById('aif');
  if (f) { f.innerHTML = footerHtml(); const bare = document.getElementById('bb')?.hidden ?? false; f.classList.toggle('bare', bare); }
  const body = document.getElementById('aib');
  if (body) body.innerHTML = modalBody();
}

function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); close(); return; }
  if (e.key !== 'Tab') return;
  const f = [...document.querySelectorAll<HTMLElement>('#aim button')];
  if (!f.length) return;
  const first = f[0] as HTMLElement, last = f[f.length - 1] as HTMLElement;
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

function close(): void {
  $m()?.remove();
  document.removeEventListener('keydown', onKey, true);
  opener?.focus({ preventScroll: true });
  opener = null;
}

function open(): void {
  if ($m()) return;
  opener = document.activeElement as HTMLElement | null;
  const m = document.createElement('div');
  m.id = 'aim';
  m.className = 'xm';
  m.setAttribute('role', 'dialog');
  m.setAttribute('aria-modal', 'true');
  m.setAttribute('aria-label', 'AI status');
  m.innerHTML = `<div class="xd aix"><div class="hd"><div><h2>KOVA AI status</h2><small>Hybrid AI: on device first, cloud next, offline bank always.</small></div><button class="ib" data-a="ai-close" aria-label="Close">${I('x')}</button></div><div id="aib" style="display:grid;gap:var(--s4)">${modalBody()}</div><div class="row"><button class="btn ghost sm" data-a="ai-reset">${I('refresh', 'sm')} Reset counts</button><span class="sp"></span><button class="btn" data-a="ai-close">Close</button></div></div>`;
  document.body.appendChild(m);
  m.addEventListener('click', (e) => { if (e.target === m) close(); });
  document.addEventListener('keydown', onKey, true);
  (m.querySelector('.ib') as HTMLElement | null)?.focus({ preventScroll: true });
}

defineAction('ai-open', open);
defineAction('ai-close', close);
defineAction('ai-reset', () => { resetTotals(); });
defineAction('ai-warm', () => { void warmUp(); });

/** Call once from main.ts after the DOM exists. Keeps the footer and an open modal live. */
export function mountAiStatus(): void {
  onStats(refresh);
  onPwa(refresh);
  onRender(refresh);
  refresh();
}
