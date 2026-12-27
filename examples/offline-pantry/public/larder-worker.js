// Cache only the production inventory shell and its hashed JS and CSS.
// The visitor's food list stays in IndexedDB, separate from the cached HTML.
const bucket = 'larder-shell-v1'
self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))
self.addEventListener('message', (event) => {
  const files = event.data?.files
  if (
    !Array.isArray(files) ||
    files.length < 1 ||
    !files.every((file) => /^\/_bless\/[a-zA-Z0-9_-]+\.(js|css)$/.test(file))
  )
    return event.ports[0]?.postMessage({ ok: false })
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(bucket)
        const paths = ['/stock', ...files]
        await cache.addAll(paths.map((path) => new Request(path, { cache: 'reload' })))
        for (const key of await cache.keys()) {
          if (!paths.includes(new URL(key.url).pathname)) await cache.delete(key)
        }
        event.ports[0].postMessage({ ok: true })
      } catch {
        event.ports[0].postMessage({ ok: false })
      }
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return
  const shell = url.pathname === '/stock' && event.request.mode === 'navigate'
  if (!shell && !/^\/_bless\/[a-zA-Z0-9_-]+\.(js|css)$/.test(url.pathname)) return
  event.respondWith(
    (async () => {
      const cache = await caches.open(bucket)
      const key = shell ? '/stock' : url.pathname
      if (!shell) {
        const asset = await cache.match(key)
        if (asset) return asset
      }
      try {
        return await fetch(event.request)
      } catch {
        return (await cache.match(key)) || Response.error()
      }
    })(),
  )
})
