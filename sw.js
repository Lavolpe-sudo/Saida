const V = 'rhi-v1';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
    e.waitUntil(caches.open(V).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
    e.waitUntil(caches.keys()
        .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
        .then(() => self.clients.claim()));
});

// Abre do cache (funciona offline) e atualiza o cache em segundo plano
self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET') return;
    e.respondWith(caches.match(e.request).then(emCache => {
        const rede = fetch(e.request).then(r => {
            if (r.ok || r.type === 'opaque') { const copia = r.clone(); caches.open(V).then(c => c.put(e.request, copia)); }
            return r;
        }).catch(() => emCache);
        return emCache || rede;
    }));
});

self.addEventListener('notificationclick', e => {
    e.notification.close();
    e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : clients.openWindow('./')));
});
