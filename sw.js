const name = "mit-64-b16fc20b318c";
const catalogHash = "16d747f9b5853a0bcd34cf2e19eb009f6091685d9ff1e14e82a326ab984e50da";
const catalogFile = "./exercises.js" + (catalogHash ? "?v=" + catalogHash : "");
self.addEventListener("message", e => {
  if (e.data === "mit-build") e.source?.postMessage({build:name});
});
const pushConfig = {"url":"https://vmueritesuldonybxugj.supabase.co/rest/v1/rpc/mit_gym","apikey":"sb_publishable_SpOFHPXUdfaGWQO8YsvXxw_XAGXIggp"};
const files = [
  "./",
  "./index.html",
  "./app.js",
  "./fees.js",
  "./notices.js",
  "./pilot.js",
  catalogFile,
  "./style.css",
  "./style.css?v=63",
  "./gym.jpg",
  "./mit-blue.svg",
  "./mit-white.svg",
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
      .then(async () => {
        const app = await caches.match(new URL("app.js", self.registration.scope).href, {cacheName:name});
        if (!app || !(await app.text()).includes('const appBuild = "' + name + '"'))
          throw Error("Publicación incompleta");
        if (catalogHash) {
          const cache = await caches.open(name);
          const file = await cache.match(catalogFile);
          const bytes = new TextEncoder().encode((await file.text()).replaceAll("\r\n","\n"));
          const digest = await crypto.subtle.digest("SHA-256", bytes);
          const hash = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2,"0")).join("");
          if (hash !== catalogHash) throw Error("Catálogo incompleto");
          for (const path of ["./","./index.html"]) {
            const html = await (await cache.match(path)).text();
            if (!html.includes("exercises.js?v="+catalogHash)) throw Error("Catálogo desactualizado");
          }
        }
        return self.skipWaiting();
      }),
  );
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    (async () => {
      for (const id of await caches.keys()) {
        if (
          id !== name &&
          /^mit-\d+(-[a-f0-9]+)?$/.test(id) &&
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
  if (req.method !== "GET") return;
  const url=new URL(req.url);
  if (req.mode==="navigate") url.search="";
  if (!paths.has(url.href)) return;
  e.respondWith(
    caches.match(url.href, { cacheName: name }).then((hit) => hit || fetch(req)),
  );
});
async function recordMail() {
  if (!pushConfig) return [];
  const sub = await self.registration.pushManager.getSubscription();
  if (!sub) return [];
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sub.endpoint));
  const device = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,"0")).join("");
  const result = await fetch(pushConfig.url, {
    method:"POST", cache:"no-store", redirect:"error",
    headers:{apikey:pushConfig.apikey, "Content-Type":"application/json"},
    body:JSON.stringify({access_key:device, payload:{action:"push_mail"}}),
    signal:AbortSignal.timeout(4500),
  });
  const rows = result.ok && await result.json();
  return Array.isArray(rows) ? rows : [];
}
self.addEventListener("push", (e) => {
  e.waitUntil((async () => {
    const rows = await recordMail().catch(() => []);
    if (!rows.length) rows.push({title:"MIT Entrenamiento", body:"Hay un nuevo aviso del gimnasio. Tocá para leerlo."});
    await Promise.all(rows.map(row => self.registration.showNotification(row.title, {
      body: row.body,
      icon: "./192.png",
      tag: row.id ? "mit-record-" + row.id : "mit-avisos",
    })));
  })());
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
