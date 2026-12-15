// 通知を受け取るための仕組み（Service Worker）。
// 通知の中身は送り手（チャットの Apps Script）がこの iPhone 用に暗号化して送ってくる（送った人の名前だけ。メッセージは入っていない）。
// 通知を押すと、開いているチャットを前に出す。開いていなければ、中身に入っているページ（自分用のリンク）を開く。
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (ev) => ev.waitUntil(self.clients.claim()));

self.addEventListener('push', (ev) => {
  let d = {};
  try { d = ev.data ? ev.data.json() : {}; } catch (e) { d = { body: ev.data ? ev.data.text() : '' }; }
  ev.waitUntil(self.registration.showNotification(d.title || 'CTSチャット', {
    body: d.body || '',
    tag: d.tag || 'chat',
    icon: 'apple-touch-icon.png',
    data: { url: d.url || './' },
  }));
});

self.addEventListener('notificationclick', (ev) => {
  ev.notification.close();
  const url = (ev.notification.data && ev.notification.data.url) || './';
  ev.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) {
      if ('focus' in c) return c.focus();
    }
    return self.clients.openWindow(url);
  }));
});
