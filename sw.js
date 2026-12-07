/* GCSE Study service worker: cache-first for fonts/icons/thumbs, network-first (cache fallback) for pages. Never touches /api or Firebase. */
const VERSION = 'gs-v23', STATIC = 'gs-static-' + VERSION, PAGES = 'gs-pages-' + VERSION;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== STATIC && k !== PAGES).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  const p = u.pathname;
  if (p.startsWith('/api/') || p.includes('firebase') || p.includes('googleapis') || p.endsWith('/sw.js')) return;
  if (/^\/assets\/(fonts|icons|thumbs)\//.test(p)) {
    e.respondWith(caches.open(STATIC).then(c => c.match(r).then(h => h || fetch(r).then(n => { if (n.ok) c.put(r, n.clone()); return n; }))));
    return;
  }
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(n => { if (n.ok) { const k = n.clone(); caches.open(PAGES).then(c => c.put(r, k)); } return n; })
      .catch(() => caches.match(r).then(h => h || caches.match('/app'))));
  }
});
