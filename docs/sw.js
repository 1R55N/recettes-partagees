// Service worker : garde l'application en cache pour l'ouvrir même sans réseau.
// Les données (Firestore) ont leur propre cache hors ligne et ne passent pas par ici.
const CACHE = 'recettes-v3';
const SHELL = ['./', 'index.html', 'styles.css', 'app.js', 'config.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png'];
const NETWORK_TIMEOUT = 3500; // au-delà, réseau trop lent (magasin…) : on sert la copie en cache

self.addEventListener('install', (e) => {
  // cache: 'reload' : on prend les fichiers sur le serveur, jamais une copie périmée du navigateur.
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(SHELL.map((url) => new Request(url, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Réseau d'abord (toujours la dernière version publiée), copie en cache si hors ligne ou trop lent.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const network = fetch(req, { cache: 'no-cache' }).then(async (res) => {
    if (res.ok) await (await caches.open(CACHE)).put(req, res.clone());
    return res;
  });
  e.waitUntil(network.then(() => {}, () => {}));
  e.respondWith((async () => {
    const cached = await caches.match(req, { ignoreSearch: true });
    if (!cached) return network;
    const slow = new Promise((resolve) => { setTimeout(() => resolve(null), NETWORK_TIMEOUT); });
    try {
      return (await Promise.race([network, slow])) || cached;
    } catch {
      return cached;
    }
  })());
});
