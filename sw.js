self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Menangkap sinyal Push Notification dari Server Vercel saat web ditutup
self.addEventListener('push', (event) => {
  let payload = {
    title: 'GALAXORA AI Studio',
    body: 'Ada pembaruan baru dari server GALAXORA.',
    url: '/',
  };

  if (event.data) {
    try {
      payload = { ...payload, ...event.data.json() };
    } catch {
      payload.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: 'https://cdn-icons-png.flaticon.com/512/4712/4712109.png',
      badge: 'https://cdn-icons-png.flaticon.com/512/4712/4712109.png',
      vibrate: [120, 60, 120],
      data: { url: payload.url || '/' },
    })
  );
});

// Membuka atau memfokuskan aplikasi GALAXORA saat notifikasi diklik
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});