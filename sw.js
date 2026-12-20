const name = "mit-23";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(name)
      .then((c) =>
        c.addAll([
          "./",
          "./app.js",
          "./fees.js",
          "./exercises.js",
          "./style.css",
          "./gym.jpg",
          "./mit.jpg",
          "./180.png",
          "./body.woff2",
          "./display.woff2",
          "./lucide.min.js",
          "./192.png",
          "./512.png",
          "./app.webmanifest",
        ]),
      ),
  ),
);
self.addEventListener("fetch", (e) => {
  if (e.request.method === "GET")
    e.respondWith(
      fetch(e.request).catch(() =>
        caches.match(e.request, { cacheName: name }),
      ),
    );
});

self.addEventListener("push", (e) => {
  e.waitUntil(
    self.registration.showNotification("MIT Entrenamiento", {
      body: "Hay un nuevo aviso del gimnasio. Tocá para leerlo.",
      icon: "./192.png",
      tag: "mit-avisos",
    }),
  );
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window" });
      const app = windows.find((w) =>
        w.url.startsWith(self.registration.scope),
      );
      if (app) {
        await app.focus();
        app.postMessage("mit-news");
      } else await self.clients.openWindow("./#avisos");
    })(),
  );
});
