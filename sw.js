/* Nightfall service worker — offline shell cache + in-app notifications.
   Push notifications while the app is closed need a push server; this SW
   caches the shell so the game loads offline and shows local notifications
   scheduled by the open app (energy full / war / Full Moon).
   v28 re-run: Pages deploy #11 failed on a transient GitHub artifact
   fetch error ("Found 0 artifact(s)"); this no-op change re-triggers it. */
const CACHE = 'nightfall-v129.56.17'; /* v129.9 — cache bump REQUIRED so the v129.9 login background actually reaches players. */
const CORE = ['./', './index.html', './styles.css?v129.56.17', './data.js?v129.56.17', './app.js?v129.56.17', './config.js?v129.56.17', './supabase-js.js?v129.56.17', './assets/ic-character.webp', './assets/ic-contracts.webp', './assets/ic-quests.webp', './assets/ic-arena-hero.webp?v129.56.17', './assets/ic-market.webp', './assets/ic-war.webp', './assets/ic-hideout.webp', './assets/ic-gold.webp', './assets/shard-3d.webp', './assets/energy-3d.webp', './assets/ic-health.webp', './assets/ic-settings.webp', './assets/ic-xp.webp', './assets/faction-shadow.webp', './manifest.json', './assets/cover-nightfall.webp', './assets/splash-warrior.webp', './assets/transform-stone.webp', './assets/war-helmet.webp', './assets/potion-en-small.webp', './assets/potion-en-big.webp', './assets/potion-en-full.webp', './assets/potion-dark-shadow.webp', './assets/potion-void-blood.webp', './assets/potion-golden-contracts.webp', './assets/potion-wisdom.webp', './assets/potion-blood-banner.webp', './assets/hideout-vault-shadow.webp', './assets/hideout-security-shadow.webp', './assets/hideout-altar-shadow.webp', './assets/hideout-vault-tech.webp', './assets/hideout-security-tech.webp', './assets/hideout-altar-tech.webp', './assets/hideout-vault-blood.webp', './assets/hideout-security-blood.webp', './assets/hideout-altar-blood.webp', './assets/hideout-vault-void.webp', './assets/hideout-security-void.webp', './assets/hideout-altar-void.webp', './assets/hideout-den-shadow.webp', './assets/hideout-forge-shadow.webp', './assets/hideout-watch-shadow.webp', './assets/hideout-nemesis-shadow.webp', './assets/hideout-library-shadow.webp', './assets/hideout-sanctum-shadow.webp', './assets/hideout-den-tech.webp', './assets/hideout-forge-tech.webp', './assets/hideout-watch-tech.webp', './assets/hideout-nemesis-tech.webp', './assets/hideout-library-tech.webp', './assets/hideout-sanctum-tech.webp', './assets/hideout-den-blood.webp', './assets/hideout-forge-blood.webp', './assets/hideout-watch-blood.webp', './assets/hideout-nemesis-blood.webp', './assets/hideout-library-blood.webp', './assets/hideout-sanctum-blood.webp', './assets/hideout-den-void.webp', './assets/hideout-forge-void.webp', './assets/hideout-watch-void.webp', './assets/hideout-nemesis-void.webp', './assets/hideout-library-void.webp', './assets/hideout-sanctum-void.webp'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.all(CORE.map((u) => c.add(new Request(u,{cache:'no-store'})).catch(() => null)))).then(() => self.skipWaiting())); }); /* v129.46 — one failed asset never blocks install/upgrade */ /* v129.17 (F-3) — a failed addAll used to leave a partial cache behind for the new version; drop it so the next install starts clean. */
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  /* v129.6 — sw.js itself must never be served or stored from the runtime
     cache: the old handler was cache-first for every GET including sw.js,
     so an in-page read (and any re-check) returned the stale cached copy
     (v129.2 name seen while the app was v129.3) and masked new versions.
     Bypass the SW entirely for sw.js so the browser always fetches it
     fresh from the network (registration already uses updateViaCache:'none'). */
  if (new URL(e.request.url).pathname.endsWith('/sw.js')) return;
  /* v129.17 (F-3) — supabase-js.js is network-first: the cache-first
     handler used to serve a corrupt cached copy forever, and the only
     recovery was the manual repair button. A network failure still
     falls back to the cache. */
  /* v129.46 — shell files network-first: cache-first served mixed
     old-index/new-app (or reverse) after upgrades and boot died on
     Mina's phone (splash 8% + boot-fail). Network first keeps index/
     app/data/styles one version; cache is offline fallback only. */
  const _pn = new URL(e.request.url).pathname;
  if (e.request.mode === 'navigate' || /\/(index\.html|app\.js|data\.js|styles\.css|config\.js|supabase-js\.js)$/.test(_pn)) { const _net=fetch(e.request,{cache:'no-store'}); e.respondWith(Promise.race([_net, new Promise((_,rej)=>setTimeout(()=>rej(new TypeError('shell timeout')),4000))]).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return res; }).catch(() => caches.match(e.request,{ignoreSearch:true}).then((hit) => hit || _net /* v129.55 timeout+cache-miss falls through to in-flight fetch */))); return; /* v129.55 shell fetch 4s timeout -> cache, never hang boot */ }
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
/* v41 — real push: show the notification the push server sent, and open
   the game when it is tapped. The digest is sent by the scheduled
   netlify/functions/push-digest.js using the VAPID keys. */
self.addEventListener('push', (e) => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch (err) {}
  const title = data.title || 'فصائل الظل: نايتفل';
  const body = data.body || 'طاقتك ممتلئة وعقود جديدة بانتظارك في نايتفل!';
  e.waitUntil(self.registration.showNotification(title, { body, icon: './assets/faction-shadow.webp', badge: './assets/faction-shadow.webp', data: { url: './' } }));
});
self.addEventListener('notificationclick', (e) => { e.notification.close(); const url = (e.notification.data && e.notification.data.url) || './'; e.waitUntil(clients.openWindow(url)); });
// v31 deploy retry
// v39 deploy retry — Pages missed the v39 push event, re-trigger

/* redeploy v129.56.17 — Pages did not pick up 65f58c1 */
