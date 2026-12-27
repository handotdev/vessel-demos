import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'vessel-react'
import { CartContext } from '../lib/cart'
import { validBag, type Product, type Bag } from '../lib/catalog'
import './base.css'
import './style.css'
const key = 'clay.cart.v1'
export default function Layout({ children }: { children: ReactNode }) {
  const [bag, setBag] = useState<Bag>({})
  const [ready, setReady] = useState(false)
  const [local, setLocal] = useState(false)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '{}')
      if (validBag(saved)) setBag(saved)
    } catch {
      setLocal(true)
    }
    setReady(true)
  }, [])
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(key, JSON.stringify(bag))
      } catch {
        setLocal(true)
      }
  }, [bag, ready])
  function change(item: Product, step: number) {
    setBag((old) => {
      const next = { ...old }
      const n = Math.min(item.stock, (old[item.id] || 0) + step)
      if (n <= 0) delete next[item.id]
      else next[item.id] = n
      return next
    })
  }
  const count = Object.values(bag).reduce((a, b) => a + b, 0)
  return (
    <CartContext.Provider value={{ bag, ready, change, clear: () => setBag({}) }}>
      <div className="wrap" data-ready={ready}>
        <header className="bar">
          <Link className="wordmark" href="/">
            Clay &amp; Co.
          </Link>
          <nav className="row">
            <Link href="/">Collection</Link>
            <Link href="/bag" className="bagLink">
              Bag ({count})
            </Link>
          </nav>
        </header>
        {local && (
          <p role="alert">Browser storage is unavailable. Keep this tab open to keep your bag.</p>
        )}
        {children}
      </div>
    </CartContext.Provider>
  )
}
