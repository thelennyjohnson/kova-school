import { aiEnabled, explain as aiExplain } from '../ai/hybrid';
import { trapFor } from '../ai/schemas';
import { I, esc } from '../core/dom';
import { rich } from '../core/math';
import { defineAction } from '../core/router';
import { localizeRenderedUi } from '../i18n/page';
import { S } from '../core/state';
import { normalizeLocale } from '../core/languages';
import { concept } from '../data/concepts';
import type { Question } from '../data/types';
import { fallbackUrl, resolveVideos, type Found, type Spec } from '../data/videoSearch';
import { embedUrl, watchUrl } from '../data/videos';
import { starsHtml } from '../data/videoRatings';

/** What the "Explain more" modal is about: an answered question (right or wrong) or a lesson's module. */
export interface ExplainCtx {
  title: string;
  conceptId?: string;
  q?: Question;
  /** What the learner chose ('' = "I don't know yet"). */
  picked?: string;
  ok?: boolean;
}

let ctx: ExplainCtx | null = null;
/** Set once at start-up (main.ts) so this file does not depend on the quiz or tutor screens. */
let askHandler: ((q: Question, picked: string) => void) | null = null;
export const setAskHandler = (fn: (q: Question, picked: string) => void): void => { askHandler = fn; };
export const setExplain = (c: ExplainCtx | null): void => { ctx = c; };

export interface Parts {
  heading: string;
  rows: string[];
  body: string[];
  builtOn: string[];
  /** The question author's note on why the picked wrong option is tempting ("added the tops and the bottoms separately"), if tagged. */
  trap: string | null;
}

/** The written part of the modal, from stored content only (works offline). Pure. */
export function explainParts(c: ExplainCtx): Parts {
  const cc = c.conceptId ? concept(c.conceptId) : undefined;
  const rows: string[] = [];
  if (c.q) {
    const mine = c.picked === undefined ? null : c.picked === '' ? 'I did not know yet' : c.picked;
    if (mine !== null) rows.push(`Your answer: ${mine}${c.ok ? ' (correct)' : ''}`);
    rows.push(`Correct answer: ${c.q.answer}`);
  }
  const body: string[] = [];
  if (c.q?.why) body.push(c.q.why);
  if (cc) { body.push(cc.idea); body.push(`Example: ${cc.example}`); }
  const builtOn = cc ? cc.prereq.map((p) => concept(p)?.name).filter((x): x is string => Boolean(x)) : [];
  const trap = c.q && c.ok === false && c.picked ? trapFor(c.q, c.picked) : null;
  return { heading: c.title, rows, body, builtOn, trap };
}

const specOf = (c: ExplainCtx): Spec => ({ conceptId: c.conceptId, topic: c.q?.topic ?? c.title, locale: normalizeLocale(S.lang || 'en') });

let videos: Found[] = [];
let vi = 0;
let opener: HTMLElement | null = null;

function videoHtml(spec: Spec, loading: boolean): string {
  const link = `<a class="xl" href="${esc(fallbackUrl(spec))}" target="_blank" rel="noopener noreferrer">${I('globe', 'sm')}<span>Search YouTube for this topic</span></a>`;
  if (loading) return `<p class="mut">Finding a video…</p>${link}`;
  const v = videos[vi];
  if (!v) return `<p class="mut">No video could be loaded right now. You can search for one yourself.</p>${link}`;
  return `<div class="yt-frame" aria-busy="true"><div class="yt-skeleton" role="status"><span class="yt-spinner" aria-hidden="true"></span><span>Loading video…</span></div><iframe class="yt-player" title="${esc(v.title)}" src="${esc(embedUrl(v.id))}" loading="lazy" allow="encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><small class="mut">${esc(v.title)}${v.channel ? ` · ${esc(v.channel)}` : ''}</small>${starsHtml(v.id, 'Did this video help?')}<div class="xb">${videos.length > 1 ? `<button class="btn sm" data-a="x-next">${I('arrow', 'sm')} Next video</button>` : ''}<a class="btn sm ghost" href="${esc(watchUrl(v.id))}" target="_blank" rel="noopener noreferrer">Open on YouTube</a></div>${link}`;
}

const $x = (s: string): HTMLElement | null => document.querySelector<HTMLElement>(`#xm ${s}`);

function close(): void {
  document.getElementById('xm')?.remove();
  document.removeEventListener('keydown', onKey, true);
  ctx = ctx; // keep the context: the learner may reopen it
  opener?.focus({ preventScroll: true });
  opener = null;
}

function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); close(); return; }
  if (e.key !== 'Tab') return;
  const f = [...document.querySelectorAll<HTMLElement>('#xm button, #xm a[href]')];
  if (!f.length) return;
  const first = f[0] as HTMLElement, last = f[f.length - 1] as HTMLElement;
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

async function open(): Promise<void> {
  const c = ctx;
  if (!c) return;
  document.getElementById('xm')?.remove();
  opener = document.activeElement as HTMLElement | null;
  const p = explainParts(c), spec = specOf(c);
  videos = []; vi = 0;
  const m = document.createElement('div');
  m.id = 'xm';
  m.className = 'xm';
  m.setAttribute('role', 'dialog');
  m.setAttribute('aria-modal', 'true');
  m.setAttribute('aria-label', 'Explain more');
  // The tag sits right under "Your answer", so the page reads: what you chose, why it was tempting, what is right.
  const trapRow = p.trap ? `<span class="mut" style="display:flex;gap:var(--s2);align-items:flex-start"><span style="color:var(--gold);display:flex">${I('bulb', 'sm')}</span><span>You may have ${esc(p.trap)}.</span></span>` : '';
  const rows = p.rows.length ? `<div class="xr">${p.rows.map((r, i) => `<span${i === 0 && c.ok === false ? ' style="color:var(--bad)"' : ''}>${rich(r)}</span>${i === 0 ? trapRow : ''}`).join('')}</div>` : '';
  m.innerHTML = `<div class="xd"><div class="row" style="justify-content:space-between"><h2>Explain more</h2><button class="ib" data-a="x-close" aria-label="Close">${I('x')}</button></div><h3>${esc(p.heading)}</h3>${rows}${p.body.map((t) => `<p>${rich(t)}</p>`).join('')}${p.builtOn.length ? `<small class="mut">This builds on: ${p.builtOn.map(esc).join(', ')}.</small>` : ''}<div id="xai"></div><div class="xv" id="xv">${videoHtml(spec, true)}</div>${c.q ? `<button class="btn ghost" data-a="x-ask">${I('bot', 'sm')} Ask KOVA AI about this</button>` : ''}<button class="btn" data-a="x-close">Back to ${c.q ? 'the quiz' : 'the lesson'}</button></div>`;
  document.body.appendChild(m);
  localizeRenderedUi(m);
  m.addEventListener('click', (e) => { if (e.target === m) close(); });
  document.addEventListener('keydown', onKey, true);
  (m.querySelector('.ib') as HTMLElement | null)?.focus({ preventScroll: true });

  const q = c.q;
  if (q && aiEnabled()) {
    $x('#xai')?.insertAdjacentHTML('beforeend', '<p class="mut"><small>Getting a deeper explanation…</small></p>');
    void aiExplain(q, c.picked ?? '').then((r) => {
      const box = $x('#xai');
      if (!box) return;
      box.innerHTML = r.text ? `<div class="xr"><b>${I('bot', 'sm')} KOVA AI explains</b><span>${rich(r.text.trim())}</span><small class="mut">Written by AI. The correct answer above is checked by KOVA.</small></div>` : '';
      localizeRenderedUi(box);
    });
  }
  videos = await resolveVideos(spec);
  const box = $x('#xv');
  if (box) { box.innerHTML = videoHtml(spec, false); localizeRenderedUi(box); }
}

defineAction('explain', () => { void open(); });
defineAction('explain-lesson', (el) => {
  const id = el.dataset.c as string;
  setExplain({ title: concept(id)?.name ?? 'This module', conceptId: id });
  void open();
});
defineAction('x-close', close);
defineAction('x-ask', () => {
  const c = ctx;
  if (!c?.q) return;
  const q = c.q, picked = c.picked ?? '';
  close();
  askHandler?.(q, picked);
});
defineAction('x-next', () => {
  if (videos.length < 2) return;
  vi = (vi + 1) % videos.length;
  const c = ctx;
  const box = $x('#xv');
  if (c && box) { box.innerHTML = videoHtml(specOf(c), false); localizeRenderedUi(box); }
});

export const explainButton = (): string => `<button class="btn sm ghost" data-a="explain" aria-label="Explain more">${I('search', 'sm')} Explain more</button>`;
