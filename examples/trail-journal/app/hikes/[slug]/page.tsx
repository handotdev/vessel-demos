import { useState } from 'react'
import { useHydrated } from 'vessel-react'
import type { LoadContext, PageProps } from 'vessel-react'
import { index, getTrail } from '../../../lib/hikes.server'
export function generateStaticParams() {
  return index().map((t) => ({ slug: t.slug }))
}
export function load({ params }: LoadContext<'slug'>) {
  return getTrail(params.slug)
}
function Pace({ distance }: { distance: number }) {
  const ready = useHydrated()
  const [speed, setSpeed] = useState(4)
  const minutes = Math.round((distance / speed) * 60)
  return (
    <section className="stack panel pad estimate">
      <h2>Walking time</h2>
      <output data-testid="estimate" aria-live="polite">
        {Math.floor(minutes / 60)}h {minutes % 60}m
      </output>
      <label className="stack">
        Pace · {speed} km/h
        <input
          type="range"
          disabled={!ready}
          min="2"
          max="6"
          step=".5"
          value={speed}
          onChange={(e) => setSpeed(e.currentTarget.valueAsNumber)}
        />
      </label>
      <p className="fine">For the full distance at a steady pace. Excludes climbs and breaks.</p>
    </section>
  )
}
export default function Article({ data }: PageProps<typeof load>) {
  return (
    <main>
      <title>{data.name + ' | Highline'}</title>
      <div className="split heading">
        <div className="lead">
          <p className="kicker">
            Walk {data.issue} / {data.place}
          </p>
          <h1>{data.name}</h1>
        </div>
        <div className="row">
          <span>{data.distance} km round trip</span>
          <span>↑ {data.climb} m</span>
        </div>
      </div>
      <img
        className="hero"
        src={'/' + data.cover + '.svg'}
        width="1200"
        height="460"
        alt={'An illustration of ' + data.place}
      />
      <div className="copy">
        <article className="stack">
          <h2>{data.deck}</h2>
          <p>{data.description}</p>
          <p>{data.detail}</p>
          <a href={'/hikes/' + data.next.slug}>Next walk · {data.next.name} →</a>
        </article>
        <aside>
          <Pace distance={data.distance} />
        </aside>
      </div>
    </main>
  )
}
