import { esc } from './dom';
import type { Route } from './state';

/** A learner who has already set up (picked a goal) or taken the placement is "returning": they never see the landing or placement entry again. */
export const isReturning = (s: { goal: string; aw: { placed: number } }): boolean => s.goal !== '' || s.aw.placed === 1;

/** Where the logo and "leave" take you: the dashboard for a returning learner, the welcome page only for a brand-new one. */
export const homeRoute = (returning: boolean): Route => (returning ? 'menu' : 'welcome');

export interface LeaveCopy { title: string; body: string; stay: string; leave: string }

export const QUIZ_LEAVE: LeaveCopy = {
  title: 'Leave this quiz?',
  body: 'Your progress in this quiz will be lost, and you will have to retake it.',
  stay: 'Keep going',
  leave: 'Leave quiz',
};

export const PLACEMENT_LEAVE: LeaveCopy = {
  title: 'Leave placement?',
  body: 'Your answers so far will be lost, and you will have to retake the placement. Your plan is only saved when you tap Enter KOVA.',
  stay: 'Keep going',
  leave: 'Leave placement',
};

let open: HTMLElement | null = null;
export const leaveOpen = (): boolean => open !== null;

/** Ask before throwing progress away. "Keep going" is the default; Escape and a tap outside also keep going. */
export function confirmLeave(copy: LeaveCopy, onLeave: () => void): void {
  if (open) return;
  const prev = document.activeElement as HTMLElement | null;
  const el = document.createElement('div');
  el.className = 'xm';
  el.id = 'lv';
  el.innerHTML = `<div class="xd" role="alertdialog" aria-modal="true" aria-labelledby="lv-t" aria-describedby="lv-b"><h2 id="lv-t">${esc(copy.title)}</h2><p id="lv-b" class="mut">${esc(copy.body)}</p><div class="xb"><button class="btn lg" id="lv-stay">${esc(copy.stay)}</button><button class="btn ghost" id="lv-go">${esc(copy.leave)}</button></div></div>`;
  const close = (): void => {
    document.removeEventListener('keydown', onKey, true);
    el.remove();
    open = null;
    prev?.focus?.({ preventScroll: true });
  };
  const onKey = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); }
  };
  document.addEventListener('keydown', onKey, true);
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  el.querySelector('#lv-stay')?.addEventListener('click', close);
  el.querySelector('#lv-go')?.addEventListener('click', () => { close(); onLeave(); });
  document.body.appendChild(el);
  open = el;
  el.querySelector<HTMLElement>('#lv-stay')?.focus();
}
