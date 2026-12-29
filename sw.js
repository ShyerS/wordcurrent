/* Offline support: keeps a copy of the app so it opens without internet.
   When you change any file, bump VERSION so devices download the new copy. */
const VERSION = 'wordcurrent-v11';
const FILES = [
  './', './index.html', './content.js', './layout.js', './manifest.json',
  './icons/icon-192.png', './icons/icon-512.png', './tiles/edge-l.webp', './tiles/edge-r.webp', './tiles/fade-l.webp', './tiles/fade-r.webp', './tiles/water-mask.png', './tiles/ripple.png',
  ...['A','B','C'].flatMap(c => [1,2,3,4,5].map(r => `./tiles/${c}${r}.webp`))
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    // also keep a copy of the fonts and anything else it loads
    if (res.ok || res.type === 'opaque') {
      const copy = res.clone();
      caches.open(VERSION).then(c => c.put(e.request, copy));
    }
    return res;
  }).catch(() => caches.match('./index.html'))));
});
