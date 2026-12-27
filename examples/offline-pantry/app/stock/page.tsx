import { useEffect, useRef, useState, type FormEvent } from 'react'
import { openStore, transact, cachePage, type Food } from '../../lib/storage'
export default function Inventory() {
  const [items, setItems] = useState<Food[]>([])
  const [online, setOnline] = useState(true)
  const [cached, setCached] = useState('Preparing offline copy…')
  const [filter, setFilter] = useState(false)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const db = useRef<IDBDatabase | null>(null)
  useEffect(() => {
    let live = true
    function connect() {
      setOnline(navigator.onLine)
    }
    connect()
    window.addEventListener('online', connect)
    window.addEventListener('offline', connect)
    openStore()
      .then(async (store) => {
        if (!live) {
          store.close()
          return
        }
        db.current = store
        const rows = await transact(store)
        if (live) {
          setItems(rows)
          setReady(true)
        }
      })
      .catch(() => setError('Cannot open local storage. Allow site data and try again.'))
    if (import.meta.env.PROD) {
      cachePage()
        .then(() => setCached('Offline copy ready'))
        .catch(() => setCached('Offline copy unavailable'))
    } else setCached('Offline copy is available in production builds')
    const refresh = () => {
      if (db.current)
        void transact(db.current)
          .then(setItems)
          .catch(() => setError('Could not refresh this list.'))
    }
    window.addEventListener('focus', refresh)
    return () => {
      live = false
      db.current?.close()
      db.current = null
      window.removeEventListener('focus', refresh)
      window.removeEventListener('online', connect)
      window.removeEventListener('offline', connect)
    }
  }, [])
  useEffect(() => {
    if (online) return
    // An offline reload can restore the flag without an online event. No network poll.
    const timer = window.setInterval(() => {
      if (navigator.onLine) setOnline(true)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [online])
  async function change(item: Food | string, by = 0) {
    if (!db.current) return
    try {
      setItems(await transact(db.current, item, by))
      setError('')
    } catch {
      setError('Could not save this change to the browser.')
    }
  }
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const values = new FormData(e.currentTarget)
    const name = String(values.get('name')).trim()
    if (!name || items.some((i) => i.name.toLowerCase() === name.toLowerCase())) {
      setError('Use a new item name.')
      return
    }
    void change({
      id: crypto.randomUUID(),
      name,
      count: Number(values.get('count')),
      minimum: Number(values.get('minimum')),
    })
    e.currentTarget.reset()
    setFilter(false)
  }
  const low = items.filter((i) => i.count < i.minimum)
  const shown = filter ? low : items
  return (
    <main data-ready={ready}>
      <title>Pantry | Larder</title>
      <section className="lead">
        <div className="split">
          <span className="kicker">Kitchen / Inventory</span>
          <span className="tag" role="status">
            {online ? 'Online' : 'Offline'}
          </span>
        </div>
        <h1>In the cupboard</h1>
        <p className="muted">
          {ready
            ? items.length + ' ingredients · ' + low.length + ' below target'
            : 'Opening your pantry…'}{' '}
          · {cached}
        </p>
      </section>
      {error && <p role="alert">{error}</p>}
      <div className="pantry">
        <section>
          <div className="actions tabs">
            <button disabled={!ready} aria-pressed={!filter} onClick={() => setFilter(false)}>
              All items
            </button>
            <button disabled={!ready} aria-pressed={filter} onClick={() => setFilter(true)}>
              Shopping list ({low.length})
            </button>
          </div>
          {!shown.length && ready && (
            <div className="empty">{filter ? 'All stocked up.' : 'Add your first ingredient.'}</div>
          )}
          {shown.map((item) => (
            <article key={item.id} className="food">
              <div>
                <h2>{item.name}</h2>
                {item.count < item.minimum ? (
                  <span className="need">Buy {item.minimum - item.count} more</span>
                ) : (
                  <span className="fine">Target {item.minimum}</span>
                )}
              </div>
              <div className="counter">
                <button
                  aria-label={'Use one ' + item.name}
                  disabled={!item.count}
                  onClick={() => change(item.id, -1)}
                >
                  −
                </button>
                <strong data-testid={'count-' + item.name}>{item.count}</strong>
                <button
                  aria-label={'Restock ' + item.name}
                  disabled={item.count >= 999}
                  onClick={() => change(item.id, 1)}
                >
                  +
                </button>
              </div>
              <button
                className="delete"
                aria-label={'Delete ' + item.name}
                onClick={() => change(item.id)}
              >
                ×
              </button>
            </article>
          ))}
        </section>
        <form className="panel pad stack" onSubmit={add}>
          <h2>Add an ingredient</h2>
          <label className="field">
            Name
            <input disabled={!ready} name="name" placeholder="Pasta" required maxLength={48} />
          </label>
          <div className="pair">
            <label className="field">
              Quantity
              <input
                disabled={!ready}
                name="count"
                type="number"
                min="0"
                max="999"
                required
                defaultValue={1}
              />
            </label>
            <label className="field">
              Target
              <input
                disabled={!ready}
                name="minimum"
                type="number"
                min="1"
                max="999"
                required
                defaultValue={2}
              />
            </label>
          </div>
          <button className="primary" disabled={!ready}>
            Add item
          </button>
          <p className="fine">
            This list lives in this browser. Low stock goes on the shopping list.
          </p>
        </form>
      </div>
    </main>
  )
}
