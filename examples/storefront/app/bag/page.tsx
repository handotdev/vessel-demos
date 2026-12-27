import { useState } from 'react'
import { Link } from 'vessel-react'
import { lines, money, quote } from '../../lib/catalog'
import { useCart } from '../../lib/cart'
import { Pottery } from '../../lib/pottery'
import { json, message } from '../../lib/json'
export default function Bag() {
  const { bag, ready, change, clear } = useCart()
  const items = lines(bag),
    bill = quote(bag)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [receipt, setReceipt] = useState<{ reference: string; total: number } | null>(null)
  async function order() {
    setBusy(true)
    setProblem('')
    try {
      const value = await json<{ reference: string; total: number }>('/api/order', {
        body: { items: bag },
      })
      setReceipt(value)
      clear()
    } catch (error) {
      setProblem(message(error))
    } finally {
      setBusy(false)
    }
  }
  return (
    <main>
      <title>Bag | Clay &amp; Co.</title>
      <div className="lead">
        <h1>Your bag</h1>
      </div>
      {!ready ? (
        <p>Opening your bag…</p>
      ) : receipt ? (
        <div className="stack">
          <h2>Demo order complete</h2>
          <p>
            {receipt.reference} · {money(receipt.total)} · No payment was taken.
          </p>
          <Link href="/">Back to collection</Link>
        </div>
      ) : !items.length ? (
        <div className="stack">
          <p>Your bag is empty.</p>
          <Link href="/">Explore the collection</Link>
        </div>
      ) : (
        <div className="billing">
          <section>
            {items.map(({ item, count, cost }) => (
              <div className="bagRow" key={item.id}>
                <Pottery item={item} />
                <div className="stack">
                  <h2>{item.name}</h2>
                  <div className="actions">
                    <button
                      disabled={busy}
                      aria-label={'Remove one ' + item.name}
                      onClick={() => change(item, -1)}
                    >
                      −
                    </button>
                    <span>{count}</span>
                    <button
                      disabled={busy || count >= item.stock}
                      aria-label={'Add one ' + item.name}
                      onClick={() => change(item, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
                <strong>{money(cost)}</strong>
              </div>
            ))}
          </section>
          <aside className="panel pad stack">
            <h2>Summary</h2>
            <div className="split">
              Subtotal<span>{money(bill.subtotal)}</span>
            </div>
            <div className="split">
              Delivery<span>{bill.delivery ? money(bill.delivery) : 'Free'}</span>
            </div>
            <div className="split">
              <strong>Total</strong>
              <strong data-testid="total">{money(bill.total)}</strong>
            </div>
            <button className="primary" disabled={busy} onClick={order}>
              {busy ? 'Checking…' : 'Place demo order'}
            </button>
            <p className="fine">This demo collects no payment or address.</p>
            {problem && <p role="alert">{problem}</p>}
          </aside>
        </div>
      )}
    </main>
  )
}
