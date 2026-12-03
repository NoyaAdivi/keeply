// Keeply service worker: offline app shell, background reminder checks and notification clicks.
importScripts('static/parse.js', 'static/db.js', 'static/reminders.js');
const CACHE = 'keeply-v1';
const SHELL = ['./', 'index.html', 'static/style.css', 'static/app.js', 'static/a11y.js', 'static/motion.js', 'static/parse.js', 'static/db.js',
  'static/reminders.js', 'static/demo.js', 'static/logo.svg', 'static/manifest.webmanifest', 'static/icons/icon-192.png', 'static/icons/icon-512.png'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // network first for our own files so updates show up, cache when offline
    e.respondWith(fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req, c)); return r; }).catch(() => caches.match(req).then((r) => r || caches.match('index.html'))));
  } else if (/cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com|tessdata/.test(url.host + url.pathname)) {
    // OCR engine, language data and fonts: cache first so OCR also works offline after the first use
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req, c)); return r; })));
  }
});
self.addEventListener('periodicsync', (e) => { if (e.tag === 'keeply-check') e.waitUntil(KeeplyReminders.run(self.registration)); });
self.addEventListener('message', (e) => { if (e.data && e.data.type === 'check') e.waitUntil(KeeplyReminders.run(self.registration)); });
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const target = './#/r/' + ((e.notification.data && e.notification.data.id) || '');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { if ('focus' in c) { c.navigate(target); return c.focus(); } }
    return self.clients.openWindow(target);
  }));
});
