// Minimal service worker: makes the waiter panel installable. It caches nothing,
// so orders, requests and the app itself are always live from the website.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  // Only page navigations get a fallback (when offline); API calls and assets go straight to the network.
  if (event.request.mode !== 'navigate') return;
  event.respondWith(
    fetch(event.request).catch(
      () =>
        new Response(
          '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:system-ui;text-align:center;padding:3rem"><h2>You are offline</h2><p>Reconnect to the internet and reopen the app.</p></body>',
          { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
        )
    )
  );
});
