import { Link, type LoadContext, type PageProps } from 'vessel-react'
import { products, money } from '../../../lib/catalog'
import { useCart } from '../../../lib/cart'
import { Pottery } from '../../../lib/pottery'
export function load({ params }: LoadContext<'slug'>) {
  const item = products.find((product) => product.id === params.slug)
  if (!item) throw new Response('Unknown piece', { status: 404 })
  return { item }
}
export default function Detail({ data: { item } }: PageProps<typeof load>) {
  const { bag, change, ready } = useCart()
  const count = bag[item.id] || 0
  return (
    <main>
      <title>{item.name + ' | Clay & Co.'}</title>
      <div className="lead">
        <Link href="/">← Collection</Link>
      </div>
      <section className="piece">
        <Pottery item={item} />
        <div className="stack">
          <p className="kicker">Stoneware / {item.kind}</p>
          <h1>{item.name}</h1>
          <h2>{money(item.price)}</h2>
          <p>{item.note}</p>
          <p className="fine">{item.stock - count} still available</p>
          <button
            className="primary"
            disabled={!ready || count >= item.stock}
            onClick={() => change(item, 1)}
          >
            Add to bag
          </button>
          <Link href="/bag">View bag →</Link>
        </div>
      </section>
    </main>
  )
}
