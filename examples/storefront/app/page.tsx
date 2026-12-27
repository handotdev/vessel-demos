import { useState } from 'react'
import { Link } from 'vessel-react'
import { products, money } from '../lib/catalog'
import { Pottery } from '../lib/pottery'
import { useCart } from '../lib/cart'
export default function Shop() {
  const [kind, setKind] = useState('All')
  const { bag, change, ready } = useCart()
  const items = products.filter((p) => kind === 'All' || p.kind === kind)
  return (
    <main>
      <title>Collection | Clay &amp; Co.</title>
      <div className="split intro">
        <div className="lead">
          <p className="kicker">Small batch ceramics / 01</p>
          <h1>Objects for everyday.</h1>
        </div>
        <p className="muted">Free delivery from $100</p>
      </div>
      <div className="actions filters">
        {['All', 'Cups', 'Bowls', 'Vases'].map((k) => (
          <button disabled={!ready} key={k} aria-pressed={kind === k} onClick={() => setKind(k)}>
            {k}
          </button>
        ))}
      </div>
      <div className="shelf">
        {items.map((item) => (
          <article key={item.id}>
            <Link href={'/pieces/' + item.id}>
              <Pottery item={item} />
              <div className="split">
                <h2>{item.name}</h2>
                <span>{money(item.price)}</span>
              </div>
            </Link>
            <div className="split">
              <p className="fine">
                {item.stock} made · {bag[item.id] || 0} in bag
              </p>
              <button
                disabled={!ready || bag[item.id] >= item.stock}
                aria-label={'Add ' + item.name}
                onClick={() => change(item, 1)}
              >
                + Add
              </button>
            </div>
          </article>
        ))}
      </div>
    </main>
  )
}
