/* Nightfall service worker — offline shell cache + in-app notifications.
   Push notifications while the app is closed need a push server; this SW
   caches the shell so the game loads offline and shows local notifications
   scheduled by the open app (energy full / war / Full Moon).
   v28 re-run: Pages deploy #11 failed on a transient GitHub artifact
   fetch error ("Found 0 artifact(s)"); this no-op change re-triggers it. */
const CACHE = 'nightfall-v39';
const CORE = ['./', './index.html', './styles.css', './data.js', './app.js', './config.js', './supabase-js.js', './manifest.json'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
    const copy = res.clone();
    if (res.ok && new URL(e.request.url).origin === self.location.origin) caches.open(CACHE).then((c) => c.put(e.request, copy));
    return res;
  /* v39 — the old catch served index.html for EVERY failed GET, so a
     failed image request came back as HTML, the browser could not
     decode it, and imgTag hid the image. Only navigations get the
     offline shell now; images/scripts fail naturally so the retry
     in __imgRetry can work. */
  }).catch(() => (e.request.mode === 'navigate' ? caches.match('./index.html') : Promise.reject(new TypeError('network failed'))))));
});
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(clients.openWindow('./')); });
// v31 deploy retry
// v39 deploy retry — Pages missed the v39 push event, re-trigger
