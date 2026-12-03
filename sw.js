const PREFIX = 'bubei-bagu:' + self.registration.scope + ':'
const CACHE = PREFIX + '623f0b2bfe56844d'
const ASSETS = ["assets/index-CAFffRLD.js","assets/index-DerCW2Vv.css","icon-192.png","icon-512.png","icon-maskable.png","index.html","manifest.webmanifest","touch-icon.png"]
const urls = new Set(ASSETS.map(path => new URL(path, self.registration.scope).href))
const shell = new URL('index.html', self.registration.scope).href

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(async cache => {
    await cache.addAll([...urls].map(url => new Request(url, { cache: 'reload' })))
  }))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('message', event => {
  if (event.data === 'activate-update') event.waitUntil(self.skipWaiting())
})

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  if (!url.href.startsWith(self.registration.scope)) return
  const base = new URL(self.registration.scope)
  if (event.request.mode === 'navigate' && (url.pathname === base.pathname || url.pathname === new URL(shell).pathname)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(shell)) ?? fetch(event.request)))
  } else if (urls.has(url.href)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(event.request)) ?? fetch(event.request)))
  }
})

