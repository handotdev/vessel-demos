import type { LoadContext, PageProps } from 'vessel-react'
import { getGuide, paths } from '../../../lib/guides.server'
export function generateStaticParams() {
  return paths().map((p) => ({ slug: p.split('/') }))
}
export function load({ params }: LoadContext<never, 'slug'>) {
  return getGuide(params.slug.join('/'))
}
export default function Guide({ data }: PageProps<typeof load>) {
  return (
    <main className="reader">
      <title>{data.name + ' | Relay'}</title>
      <nav className="sidebar" aria-label="Guides">
        <p className="kicker">Guides</p>
        {data.links.map((link) => (
          <a key={link.href} href={link.href} aria-current={link.active ? 'page' : 'false'}>
            {link.title}
          </a>
        ))}
      </nav>
      <article className="stack">
        <div className="kicker">Guides / {data.section}</div>
        <h1>{data.name}</h1>
        <p className="subtitle">{data.subtitle}</p>
        <h2 id="steps">How it works</h2>
        <p>{data.body}</p>
        <h2 id="example">Sample event</h2>
        <div className="code">
          <div className="split">
            <b>{data.event}</b>
            <span>JSON</span>
          </div>
          <pre>
            <code>{data.example}</code>
          </pre>
        </div>
        <details>
          <summary>How do I identify this delivery?</summary>
          <p>
            Look for the room and sequence fields together. The same event keeps both values when it
            is replayed.
          </p>
        </details>
        <footer className="split">
          <a href={data.prev.href}>← {data.prev.title}</a>
          <a href={data.next.href}>{data.next.title} →</a>
        </footer>
      </article>
      <nav className="outline" aria-label="On this page">
        <p className="kicker">On this page</p>
        <a href="#steps">How it works</a>
        <a href="#example">Sample event</a>
      </nav>
    </main>
  )
}
