// Service Worker — Calculateur Perte de Charge
// Version du cache — changer ce numéro force la mise à jour
const CACHE_NAME = 'perte-charge-v1';

// Fichiers à mettre en cache pour fonctionner hors-ligne
const FILES_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// ── Installation : mise en cache des fichiers ──────────────
self.addEventListener('install', event => {
  console.log('[SW] Installation...');
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('[SW] Mise en cache des fichiers');
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// ── Activation : nettoyage des anciens caches ─────────────
self.addEventListener('activate', event => {
  console.log('[SW] Activation...');
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => {
          console.log('[SW] Suppression ancien cache:', k);
          return caches.delete(k);
        })
      )
    )
  );
  self.clients.claim();
});

// ── Interception des requêtes : Cache First ───────────────
// Stratégie : on sert depuis le cache en priorité (hors-ligne)
// Si pas dans le cache, on essaie le réseau
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).catch(() => {
        // Si pas de réseau et pas en cache, retourner l'app principale
        return caches.match('./index.html');
      });
    })
  );
});
