/* Die Seite ist umgezogen: gemerkte Dateien löschen und abmelden */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.delete('mosaictopic').then(function () { return self.registration.unregister(); })); });
