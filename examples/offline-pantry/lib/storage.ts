export type Food = { id: string; name: string; count: number; minimum: number }
export const initial: Food[] = [
  { id: '1', name: 'Arborio rice', count: 2, minimum: 2 },
  { id: '2', name: 'Black beans', count: 1, minimum: 3 },
  { id: '3', name: 'Chickpeas', count: 4, minimum: 2 },
  { id: '4', name: 'Coconut milk', count: 0, minimum: 2 },
  { id: '5', name: 'Olive oil', count: 1, minimum: 1 },
  { id: '6', name: 'Rolled oats', count: 2, minimum: 1 },
]
export function openStore() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('larder-demo', 1)
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore('food', { keyPath: 'id' })
      for (const item of initial) store.add(item)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}
// Read, change, and list in one transaction so concurrent tabs don't lose increments.
export function transact(db: IDBDatabase, item?: Food | string, delta = 0) {
  return new Promise<Food[]>((resolve, reject) => {
    const tx = db.transaction('food', item ? 'readwrite' : 'readonly')
    const store = tx.objectStore('food')
    let result: Food[] = []
    tx.oncomplete = () => resolve(result.sort((a, b) => a.name.localeCompare(b.name, 'en')))
    tx.onabort = () => reject(tx.error)
    function all() {
      const list = store.getAll()
      list.onsuccess = () => {
        result = list.result
      }
    }
    if (typeof item === 'string') {
      const read = store.get(item)
      read.onsuccess = () => {
        const value = read.result
        if (value) {
          if (!delta) store.delete(item)
          else store.put({ ...value, count: Math.max(0, Math.min(999, value.count + delta)) })
        }
        all()
      }
    } else {
      if (item) store.add(item)
      all()
    }
  })
}
export async function cachePage() {
  if (!('serviceWorker' in navigator)) throw Error('Service worker unavailable')
  if (navigator.onLine)
    await navigator.serviceWorker.register('/larder-worker.js', { scope: '/stock' })
  const worker = (await navigator.serviceWorker.ready).active
  if (!worker) throw Error('Worker missing')
  if (!navigator.onLine) return
  const files = performance
    .getEntriesByType('resource')
    .map((entry) => new URL(entry.name))
    .filter(
      (url) =>
        url.origin === location.origin &&
        url.pathname.startsWith('/_bless/') &&
        /\.(js|css)$/.test(url.pathname),
    )
    .map((url) => url.pathname)
  const channel = new MessageChannel()
  return new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      channel.port1.close()
      reject(Error('Cache timed out'))
    }, 8000)
    channel.port1.onmessage = (e) => {
      clearTimeout(timeout)
      channel.port1.close()
      e.data.ok ? resolve() : reject(Error('Cache failed'))
    }
    worker.postMessage({ files: [...new Set(files)] }, [channel.port2])
  })
}
