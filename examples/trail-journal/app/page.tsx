import type { PageProps } from 'vessel-react'
import { index } from '../lib/hikes.server'
export const prerender = true
export function load() {
  return { trails: index() }
}
export default function Home({ data }: PageProps<typeof load>) {
  return (
    <main>
      <title>Trail index | Highline</title>
      <section className="lead">
        <p className="kicker">Field journal / Volume one</p>
        <h1>Three walks into the quiet.</h1>
        <p>Illustrated dispatches from an imaginary wilderness.</p>
      </section>
      <div className="grid">
        {data.trails.map((t) => (
          <a key={t.slug} className="stack entry" href={'/hikes/' + t.slug}>
            <img src={'/' + t.cover + '.svg'} alt="" width="1200" height="460" />
            <span className="kicker">
              {t.issue} / {t.place}
            </span>
            <h2>{t.name}</h2>
            <p>{t.deck}</p>
            <b>Read the journal →</b>
          </a>
        ))}
      </div>
    </main>
  )
}
