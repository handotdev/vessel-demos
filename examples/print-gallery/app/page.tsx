import type { PageProps } from 'vessel-react'
import { prints } from '../lib/prints.server'
export const prerender = true
export function load() {
  return { prints }
}
export default function Index({ data }: PageProps<typeof load>) {
  return (
    <main>
      <title>Colour Studies | Offset</title>
      <div className="intro">
        <h1>
          Colour studies<sup>(06)</sup>
        </h1>
        <p>Six studies in shape and ink. Select a print to read its studio notes.</p>
      </div>
      <div className="grid">
        {data.prints.map((print) => (
          <a className="print" key={print.slug} href={print.href}>
            <img alt={print.alt} width="500" height="600" src={print.image} />
            <div className="caption">
              <span>{print.number}</span>
              <strong>{print.title}</strong>
              <span aria-hidden="true">↗</span>
            </div>
          </a>
        ))}
      </div>
    </main>
  )
}
