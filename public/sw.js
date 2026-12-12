/*
 * toddler talk service worker: shows the one daily nudge (2.1 The nudge).
 *
 * It only shows alerts. It doesn't cache pages or touch the family's data.
 * The nudge text arrives encrypted for this browser; the server writes it
 * (send-nudges). "Open" goes to Today. "Not today" just closes the alert:
 * skipping needs no record (no streaks, story 2.1 AC2).
 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = {};
  }
  const title = typeof data.title === 'string' && data.title ? data.title : 'toddler talk';
  const body = typeof data.body === 'string' && data.body ? data.body : 'Tonight’s question is waiting.';
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/icon-192.png',
      tag: 'daily-nudge',
      data: { url: '/' },
      actions: [
        { action: 'open', title: 'Open' },
        { action: 'not-today', title: 'Not today' },
      ],
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'not-today') return;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      for (const w of windows) {
        if ('focus' in w) {
          if ('navigate' in w) w.navigate('/').catch(() => undefined);
          return w.focus();
        }
      }
      return self.clients.openWindow('/');
    }),
  );
});
