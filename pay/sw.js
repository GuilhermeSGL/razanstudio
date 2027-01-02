// Do not cache the checkout, its scripts or any generated payment.
const CACHE = 'razan-pay-offline-v1';
const OFFLINE = new URL('./offline.html', self.location.href).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.add(OFFLINE)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('razan-pay-offline-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || event.request.mode !== 'navigate' || !event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith(fetch(event.request, {cache:'no-store'}).catch(async () => {
    const cached = await caches.match(OFFLINE);
    return cached || new Response('Sem conexão. Nenhum pagamento foi confirmado.', {status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  }));
});
