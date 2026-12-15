/*
 * Offline shell for Linear Algebra, Built Up.
 * Bump VERSION when the shell changes; hashed assets are cached at runtime as they are fetched,
 * so a visited chapter keeps working offline.
 */
const VERSION = 'v1';
const SHELL = `eola-shell-${VERSION}`;
const RUNTIME = `eola-runtime-${VERSION}`;
const SHELL_URLS = ['/', '/manifest.webmanifest', '/favicon.svg', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL)
      .then((cache) => cache.addAll(SHELL_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== SHELL && key !== RUNTIME).map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

const offlineDocument = async () => {
  const cache = await caches.open(SHELL);
  return (await cache.match('/index.html')) ?? (await cache.match('/')) ?? new Response('Offline', { status: 503, headers: { 'content-type': 'text/plain' } });
};

const navigation = (event, request) => {
  event.respondWith(
    fetch(request)
      .then(async (response) => {
        if (response.ok) {
          const copy = response.clone();
          const cache = await caches.open(SHELL);
          await cache.put('/index.html', copy);
        }
        return response;
      })
      .catch(offlineDocument),
  );
};

const asset = (event, request) => {
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached !== undefined) return cached;
      return fetch(request).then(async (response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          const cache = await caches.open(RUNTIME);
          await cache.put(request, copy);
        }
        return response;
      });
    }),
  );
};

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/__e2e')) return;
  if (request.mode === 'navigate') {
    navigation(event, request);
    return;
  }
  asset(event, request);
});
