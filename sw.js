/* WebForge Studio service worker.
   Offline-first for the studio files, network-first for pages and updates.json
   so a new deployment is picked up on the next visit. */
const CACHE = 'webforge-v7';
const CORE = [
  './index.html',
  './store.html',
  './studio-data.js',
  './studio-content.js',
  './studio-more.js',
  './studio-tools.js',
  './studio-plus.js',
  './studio-templates.js',
  './studio-import.js',
  './studio-update.js',
  './updates.json',
  './manifest.webmanifest',
  './icon.svg'
];

function cachePut(request, response) {
  if (!response || !response.ok) return;
  const copy = response.clone();
  caches.open(CACHE).then(cache => cache.put(request, copy)).catch(() => {});
}

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then(cache => Promise.all(
      CORE.map(url => fetch(url, { cache: 'reload' })
        .then(response => response.ok ? cache.put(url, response) : null)
        .catch(() => null))
    )).catch(() => {})
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

/* The update dialog asks a waiting worker to take over immediately. */
self.addEventListener('message', event => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try { url = new URL(request.url); } catch (error) { return; }
  if (url.origin !== location.origin) return;

  const isManifest = /\/updates\.json$/.test(url.pathname);
  const isNavigation = request.mode === 'navigate' ||
    (request.headers.get('accept') || '').includes('text/html');

  if (isNavigation || isManifest) {
    event.respondWith(
      fetch(request, isManifest ? { cache: 'no-store' } : undefined)
        .then(response => {
          if (isManifest) cachePut('./updates.json', response);
          else cachePut(request, response);
          return response;
        })
        .catch(() =>
          caches.match(isManifest ? './updates.json' : request)
            .then(hit => hit || (isNavigation ? caches.match('./index.html') : null))
            .then(hit => hit || Response.error())
        )
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(hit => hit || fetch(request).then(response => {
      cachePut(request, response);
      return response;
    }))
  );
});
