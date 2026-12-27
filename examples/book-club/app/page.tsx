import type { PageProps } from 'vessel-react'
import { randomUUID } from 'node:crypto'
import { recent } from '../lib/shelf.server'

// Share only public results. The identifier makes cache reuse observable in the HTML.
export const cache = { seconds: 60 }
export function load() {
  return { books: recent(), batch: randomUUID() }
}

export default function Shelf({ data }: PageProps<typeof load>) {
  return (
    <main data-batch={data.batch}>
      <title>The club shelf | Dog-ear</title>
      <div className="intro">
        <h1>The club shelf</h1>
        <p>
          What should we read next?
          <br />
          Our twelve most recent picks.
        </p>
      </div>
      <div className="shelf">
        {data.books.map((book) => (
          <article key={book.id}>
            <div className="stage">
              <div className="book" data-binding={book.binding} aria-hidden="true">
                <div className="spine" />
                <span>{book.title}</span>
                <i />
                <small>{book.author}</small>
              </div>
            </div>
            <h2>{book.title}</h2>
            <p className="author">{book.author}</p>
            <p>{book.note}</p>
          </article>
        ))}
      </div>
    </main>
  )
}
