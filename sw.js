self.addEventListener('install', function (event) {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function (event) {
  event.respondWith(fetch(event.request));
});

// 回数券の有効期限が近づいたときのプッシュ通知(送信は digital-kaisuuken の push-sender)。
self.addEventListener('push', function (event) {
  var data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { body: event.data ? event.data.text() : '' };
  }
  event.waitUntil(self.registration.showNotification(data.title || 'G-ZERO 回数券', {
    body: data.body || '',
    icon: './icon-192.png',
    badge: './icon-192.png',
    // 同じ回数券の通知は1件にまとめる(再送されても重複して並ばない)
    tag: data.tag || 'gzero',
    data: { url: data.url || '' }
  }));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();

  var target = self.registration.scope;
  var requested = event.notification.data && event.notification.data.url;
  if (requested) {
    try {
      var u = new URL(requested, self.registration.scope);
      // 通知からは、このサイト内のページだけを開く
      if (u.origin === self.location.origin) target = u.href;
    } catch (e) {}
  }

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (windows) {
      for (var i = 0; i < windows.length; i++) {
        if (windows[i].url === target && 'focus' in windows[i]) return windows[i].focus();
      }
      return self.clients.openWindow(target);
    })
  );
});
