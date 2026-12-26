// L'éditeur Godot utilise plusieurs fils d'exécution. Les navigateurs ne l'autorisent que si le
// serveur envoie deux en-têtes d'isolation. Ce fichier les ajoute quand le serveur ne le fait pas.
// Il garde aussi l'éditeur en mémoire, pour ne le télécharger qu'une fois.

const CACHE = "godot-4.8-stable";

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const nom of await caches.keys()) if (nom.startsWith("godot-") && nom !== CACHE) await caches.delete(nom);
    await self.clients.claim();
  })());
});

function isoler(reponse) {
  if (!reponse.status || reponse.type === "opaque") return reponse;
  const entetes = new Headers(reponse.headers);
  entetes.set("Cross-Origin-Opener-Policy", "same-origin");
  entetes.set("Cross-Origin-Embedder-Policy", "require-corp");
  const vide = [204, 205, 304].includes(reponse.status);
  return new Response(vide ? null : reponse.body, { status: reponse.status, statusText: reponse.statusText, headers: entetes });
}

async function repondre(requete) {
  if (!new URL(requete.url).pathname.includes("/godot/godot.editor.")) {
    // Demande au serveur si le fichier a changé, pour ne jamais garder une ancienne version du site.
    return isoler(await fetch(requete, { cache: "no-cache" }));
  }
  const cache = await caches.open(CACHE);
  const gardee = await cache.match(requete.url);
  if (gardee) return isoler(gardee);
  const reponse = await fetch(requete);
  // Un disque plein ne doit pas empêcher l'éditeur de démarrer.
  if (reponse.status === 200) cache.put(requete.url, reponse.clone()).catch(() => {});
  return isoler(reponse);
}

self.addEventListener("fetch", e => {
  if (e.request.method === "GET" && new URL(e.request.url).origin === self.location.origin) e.respondWith(repondre(e.request));
});
