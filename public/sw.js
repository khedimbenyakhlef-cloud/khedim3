// ALGÉRIE SENTINEL — Service Worker v3
// Enables PWA offline support + push notifications

const CACHE_NAME = 'sentinel-v3';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/dashboard.html',
  '/chat.html',
  '/reports.html',
  '/manifest.json'
];

// ══ INSTALL — Cache static assets ══
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(STATIC_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// ══ ACTIVATE — Clean old caches ══
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// ══ FETCH — Network first, cache fallback ══
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  // External resources (leaflet, fonts, osm tiles) — network only
  if (!url.origin.includes(self.location.origin)) {
    event.respondWith(fetch(event.request).catch(() => new Response('', {status: 503})));
    return;
  }
  event.respondWith(
    fetch(event.request)
      .then(response => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

// ══ PUSH NOTIFICATIONS ══
self.addEventListener('push', event => {
  const data = event.data ? event.data.json() : {};
  const options = {
    body: data.body || 'Nouvelle alerte de surveillance',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-72.png',
    vibrate: [200, 100, 200, 100, 200],
    data: { url: data.url || '/dashboard.html', priority: data.priority || 3 },
    actions: [
      { action: 'view', title: '🗺 Voir sur carte' },
      { action: 'dismiss', title: '✕ Ignorer' }
    ],
    tag: 'sentinel-alert-' + (data.id || Date.now()),
    requireInteraction: data.priority === 1
  };
  const title = data.priority === 1
    ? '🚨 ALERTE CRITIQUE — ALGÉRIE SENTINEL'
    : data.priority === 2
    ? '⚠ ALERTE MAJEURE — ALGÉRIE SENTINEL'
    : '📡 DÉTECTION — ALGÉRIE SENTINEL';

  event.waitUntil(self.registration.showNotification(title, options));
});

// ══ NOTIFICATION CLICK ══
self.addEventListener('notificationclick', event => {
  event.notification.close();
  if (event.action === 'dismiss') return;
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clientList => {
      const url = event.notification.data.url || '/dashboard.html';
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.postMessage({ type: 'NAVIGATE', url });
          return client.focus();
        }
      }
      return clients.openWindow(url);
    })
  );
});

// ══ BACKGROUND SYNC (for queued reports/messages) ══
self.addEventListener('sync', event => {
  if (event.tag === 'sync-detections') {
    event.waitUntil(syncDetections());
  }
});

async function syncDetections() {
  // In production: flush queued offline reports to server
  const cache = await caches.open(CACHE_NAME);
  return cache.keys().then(keys => keys.length);
}
