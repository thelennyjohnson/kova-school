import { defineAction, defineScreen, go } from '../core/router';

window.addEventListener('message', (event: MessageEvent<{ type?: unknown }>) => {
  const frame = document.querySelector<HTMLIFrameElement>('.park-frame');
  if (event.origin !== window.location.origin || event.source !== frame?.contentWindow) return;
  if (event.data?.type === 'kova-park-ready') {
    const shell = document.getElementById('park-shell');
    shell?.classList.add('ready');
    shell?.setAttribute('aria-busy', 'false');
  } else if (event.data?.type === 'kova-park-home') go('menu');
});

defineAction('park-home', () => go('menu'));

defineScreen('park', () => `<div class="park-shell" id="park-shell" aria-busy="true">
  <iframe class="park-frame" src="/kova-park.html" title="KOVA School Park"></iframe>
  <div class="park-loading" role="status" aria-live="polite">
    <img src="/kova-logo.png" alt="" class="park-loading-logo">
    <span class="park-loading-spinner" aria-hidden="true"></span>
    <strong>Loading your forest…</strong>
    <p>Just a moment while it opens.</p>
    <button class="park-loading-close" data-a="park-home" aria-label="Return to KOVA SCHOOL" title="Return to KOVA SCHOOL"><svg class="i"><use href="#i-x"></use></svg></button>
  </div>
</div>`);
