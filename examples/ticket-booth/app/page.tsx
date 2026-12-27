import { useState } from 'react'
import { useHydrated, type PageProps } from 'vessel-react'
import './style.css'

// Only public event details go in the exported page.
export const prerender = true
export function load() {
  return { title: 'Night Garden', when: '18 July · 8 pm', price: 14, limit: 6 }
}

export default function Ticket({ data }: PageProps<typeof load>) {
  const ready = useHydrated()
  const [count, setCount] = useState(2)

  return (
    <main>
      <title>{data.title + ' | After Hours'}</title>
      <article>
        <section>
          <header>
            <b>After Hours</b>
            <span>Summer series / 03</span>
          </header>
          <div className="art" aria-hidden="true">
            {Array.from({ length: 16 }, (_, n) => (
              <i key={n} style={{ transform: 'rotate(' + n * 22.5 + 'deg)' }} />
            ))}
          </div>
          <h1>{data.title}</h1>
          <p>A lantern walk through the glasshouse.</p>
        </section>
        <aside aria-label="Admission">
          <div>
            <small>East Conservatory</small>
            <h2>{data.when}</h2>
          </div>
          <div>
            <p>General admission · ${data.price}</p>
            <div className="controls">
              <button
                aria-label="Remove a ticket"
                disabled={!ready || count === 1}
                onClick={() => setCount(count - 1)}
              >
                −
              </button>
              <strong>
                {count} {count === 1 ? 'ticket' : 'tickets'}
              </strong>
              <button
                aria-label="Add a ticket"
                disabled={!ready || count === data.limit}
                onClick={() => setCount(count + 1)}
              >
                +
              </button>
            </div>
            <output aria-live="polite">
              Total <b>${data.price * count}</b>
            </output>
          </div>
          <footer>
            <button className="print" disabled={!ready} onClick={() => window.print()}>
              Print sample pass
            </button>
            <small>Sample only · No entry</small>
          </footer>
        </aside>
      </article>
    </main>
  )
}
