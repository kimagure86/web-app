// 通知を受け取るための仕組み（Service Worker）。
// 通知の中身は送り手（「ストック」の Apps Script）がこの iPhone 用に暗号化して送ってくる。
// 通知を押すと、中身に入っているページ（自分用のリンク。買うものリストの印つき）を開く。
// すでに開いているときは、そのページに買うものリストを開くよう知らせる。
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (ev) => ev.waitUntil(self.clients.claim()));

self.addEventListener('push', (ev) => {
  let d = {};
  try { d = ev.data ? ev.data.json() : {}; } catch (e) { d = { body: ev.data ? ev.data.text() : '' }; }
  ev.waitUntil(self.registration.showNotification(d.title || 'ストック', {
    body: d.body || '',
    tag: d.tag || 'stock',
    icon: 'apple-touch-icon.png',
    data: { url: d.url || './' },
  }));
});

self.addEventListener('notificationclick', (ev) => {
  ev.notification.close();
  const url = (ev.notification.data && ev.notification.data.url) || './';
  ev.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) {
      if ('focus' in c) {
        c.postMessage({ type: 'stock-open', url });
        return c.focus();
      }
    }
    return self.clients.openWindow(url);
  }));
});
