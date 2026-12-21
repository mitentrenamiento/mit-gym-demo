const name = "mit-46";
const files = [
  "./",
  "./index.html",
  "./app.js",
  "./fees.js",
  "./notices.js",
  "./pilot.js",
  "./exercises.js",
  "./style.css",
  "./style.css?v=42",
  "./gym.jpg",
  "./mit.jpg",
  "./180.png",
  "./body.woff2",
  "./display.woff2",
  "./lucide.min.js",
  "./192.png",
  "./512.png",
  "./app.webmanifest",
];
const paths = new Set(
  files.map((f) => new URL(f, self.registration.scope).href),
);
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(name)
      .then((c) =>
        c.addAll(
          files.map(
            (f) =>
              new Request(new URL(f, self.registration.scope), {
                cache: "reload",
                redirect: "error",
              }),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      for (const id of await caches.keys()) {
        if (
          id !== name &&
          /^mit-\d+$/.test(id) &&
          (await (await caches.open(id)).match(self.registration.scope))
        )
          await caches.delete(id);
      }
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || !paths.has(req.url)) return;
  e.respondWith(
    caches.match(req, { cacheName: name }).then((hit) => hit || fetch(req)),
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
