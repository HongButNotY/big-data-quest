/* Keeps the whole site in the browser, so it opens fast and works offline.
   sw.js is made by: node tools/make_cache.js   Edit sw.template.js, not sw.js. */
const VERSION = 'bdq-site-__VERSION__', FONTS = 'bdq-fonts';
const FILES = __FILES__;
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
/* Other sites on the same address have caches too, so only remove old ones that are ours. */
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('bdq-site-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
 const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
 if (u.origin === location.origin) {
  if (r.mode === 'navigate' && u.pathname !== new URL('./', location).pathname && u.pathname !== new URL('index.html', location).pathname) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })).then(x => x || fetch(r)));
 } else if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
  e.respondWith(caches.open(FONTS).then(c => c.match(r).then(x => x || fetch(r).then(n => { if (n.ok || n.type === 'opaque') c.put(r, n.clone()); return n; }))));
 }
});
