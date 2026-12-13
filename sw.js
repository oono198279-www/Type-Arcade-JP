const scope = new URL(self.registration.scope);
const cachePrefix = `type-arcade-jp:${scope.pathname}:`;
// Change this version whenever a precached file changes.
const cacheName = cachePrefix + 'v9';
const shell = new URL('index.html', scope).href;
const assets = [
  'index.html',
  'css/styles.css',
  'js/app.js',
  'js/problems.js',
  'js/queue.js',
  'js/romaji.js',
  'js/storage.js',
  'js/speech.js',
  'js/register-sw.js',
  'manifest.webmanifest',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
].map(path => new URL(path, scope).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(assets.map(url => new Request(url, {cache: 'reload'})))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(cachePrefix) && name !== cacheName) {
        await caches.delete(name);
      }
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const isHome = request.mode === 'navigate' && url.origin === scope.origin &&
    [scope.pathname, new URL(shell).pathname].includes(url.pathname);
  const key = isHome ? shell : request.url;
  if (!assets.includes(key)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match(key)) || fetch(request)
  ));
});
