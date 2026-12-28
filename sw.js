// Lets the app be installed and open without a connection: the newest copy from the network
// when there is one, the saved copy otherwise. Nothing private is stored here.
const CACHE = "anthony-2";
const FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
// A notification from the desk while the app is closed. The desk encrypts it to this phone's
// own key, so the text arrives here already readable: {t: who, b: what}. With the app open
// and in front, the app itself shows what happened and no notification is needed.
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data.json(); } catch (err) {}
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    if (list.some(c => c.visibilityState === "visible")) return;
    return self.registration.showNotification(d.t || "Anthony", { body: d.b || "Something happened at the desk.", icon: "icon-192.png", badge: "icon-192.png", tag: "desk", renotify: true });
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => list.length ? list[0].focus() : self.clients.openWindow("./")));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
