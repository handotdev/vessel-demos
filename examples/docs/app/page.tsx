import type { PageProps } from 'vessel-react'
import { entries } from '../lib/guides.server'
export const prerender = true
export function load() {
  return { items: entries() }
}
export default function Index({ data }: PageProps<typeof load>) {
  return (
    <main>
      <title>Relay guides</title>
      <section className="lead">
        <div className="kicker">Documentation</div>
        <h1>Recording with Relay</h1>
        <p className="muted">
          From the first note to the final mix, follow a session across the Relay API.
        </p>
      </section>
      <div className="guideGrid">
        {data.items.map((item) => (
          <a href={'/guide/' + item.path} key={item.path} className="panel pad stack guide">
            <span className="kicker">{item.group}</span>
            <h2>{item.title}</h2>
            <p className="muted">{item.summary}</p>
            <b>Read guide →</b>
          </a>
        ))}
      </div>
    </main>
  )
}
