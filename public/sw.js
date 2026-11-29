/* KOVA SCHOOL service worker.
 * vite.config.ts (plugin "kova-precache") copies this file into dist/ and fills in VERSION and PRECACHE at build time.
 * Rules: the app shell is saved for offline use; Firebase, Gemini, YouTube and reCAPTCHA calls are NEVER cached. */
const VERSION = '__KOVA_VERSION__';
const PRECACHE = /*__KOVA_PRECACHE__*/[]/*__END__*/;
const SHELL = 'kova-shell-' + VERSION; // the page looks for this prefix to report "Offline: ready"
const FONTS = 'kova-fonts-v1';
const SCOPE = self.registration.scope;
const INDEX = new URL('index.html', SCOPE).href;
const NAV_WAIT_MS = 4000; // on a slow connection, open the saved copy instead of waiting

// Every file of the build (including the lazy Firebase chunks) is saved before this worker activates.
// If any file fails to download, the install fails as a whole, so "ready" never means "half saved".
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(PRECACHE.map((u) => new Request(new URL(u, SCOPE).href, { cache: 'reload' })))));
});

// No skipWaiting: a new version waits until every KOVA tab is closed, so a running page never loses its own files.
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('kova-shell-') && k !== SHELL) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return; // audio is streamed straight from the network
  const u = new URL(r.url);
  if (u.origin === self.location.origin) { e.respondWith(r.mode === 'navigate' ? navigate(r) : cacheFirst(r)); return; }
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') { e.respondWith(fonts(e, r)); return; }
  // Anything else (Firebase AI, Gemini, App Check, YouTube) is not handled here: it goes straight to the network.
});

// Pages: network first (so a new deploy shows up), saved copy when offline or slow.
async function navigate(r) {
  const cache = await caches.open(SHELL);
  try {
    const res = await Promise.race([fetch(r), new Promise((_, no) => setTimeout(() => no(new Error('slow')), NAV_WAIT_MS))]);
    if (res.ok) { cache.put(INDEX, res.clone()); return res; }
    return (await cache.match(INDEX)) || res;
  } catch {
    return (await cache.match(INDEX)) || Response.error();
  }
}

// Built files have hashed names, so a saved copy is always the right one.
async function cacheFirst(r) {
  const cache = await caches.open(SHELL);
  const hit = await cache.match(r, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(r);
  if (res.ok && res.type === 'basic') cache.put(r, res.clone());
  return res;
}

// Nunito: show the saved font now, refresh it quietly.
async function fonts(e, r) {
  const cache = await caches.open(FONTS);
  const hit = await cache.match(r);
  const net = fetch(r).then((res) => { if (res.ok || res.type === 'opaque') cache.put(r, res.clone()); return res; }).catch(() => undefined);
  e.waitUntil(net);
  return hit || (await net) || Response.error();
}
