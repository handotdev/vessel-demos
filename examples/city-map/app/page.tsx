import { memo, useRef, useState, useMemo, type PointerEvent } from 'react'
import { useHydrated } from 'vessel-react'
import type { PageProps } from 'vessel-react'
import { places } from '../lib/places.server'
import { kinds, start, box, clamp, river, type View, type Place } from '../lib/geo'
// Coordinates and names are synthetic and identical for every visitor.
export const prerender = true
export function load() {
  return { points: places() }
}
const path = Array.from({ length: 105 }, (_, i) => {
  const x = i * 10 - 20
  return (i === 0 ? 'M' : 'L') + x + ' ' + river(x).toFixed(2)
}).join(' ')
const Base = memo(function Base() {
  return (
    <g aria-hidden="true">
      <defs>
        <pattern
          id="street"
          width="62"
          height="38"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-9)"
        >
          <rect width="62" height="38" fill="#fffdf5" />
          <rect x="2" y="2" width="58" height="34" rx="3" fill="#e6e5d9" />
          <path d="M4 20h54M32 3v32" stroke="#dbdcd0" fill="none" />
        </pattern>
      </defs>
      <rect width="1000" height="650" fill="url(#street)" />
      <path
        fill="#c1d9b4"
        d="M0 0h172l66 105-117 29-82 106H0zM322 464l102-54 79 57-25 93-151 17zM838 650l24-130 138-60v190zM659 90l100 13 11 80-155-12z"
      />
      <path
        d="M-40 150L380 235 650 140 1030 81M0 575L340 505 637 435 1020 584M-10 398L1030 66M391 -30L495 670M801 -10L704 670"
        stroke="#fffdf3"
        strokeWidth="12"
        fill="none"
      />
      <path d={path} fill="none" stroke="#f9f9e9" strokeWidth="62" />
      <path d={path} fill="none" stroke="#9bcedb" strokeWidth="49" />
      {[145, 445, 754, 924].map((x) => (
        <path
          key={x}
          d={'M' + (x + 6) + ' ' + (river(x) - 41) + 'l-12 82'}
          stroke="#fffdf5"
          strokeWidth="13"
        />
      ))}
      {['North End', 'Civic Hill', 'The Heights', 'Meadow', 'Old Town', 'South Quay'].map(
        (label, i) => (
          <text x={166 + (i % 3) * 327} y={i < 3 ? 122 : 519} key={label} textAnchor="middle">
            {label}
          </text>
        ),
      )}
    </g>
  )
})
const Markers = memo(function Markers({
  points,
  choose,
}: {
  points: Place[]
  choose: (p: Place) => void
}) {
  return (
    <g aria-hidden="true">
      {points.map((p) => (
        <circle
          className={'pin k' + kinds.indexOf(p.kind)}
          key={p.id}
          cx={p.x}
          cy={p.y}
          r="5"
          data-pin={p.id}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => choose(p)}
        >
          <title>{p.name}</title>
        </circle>
      ))}
    </g>
  )
})
export default function MapPage({ data }: PageProps<typeof load>) {
  const ready = useHydrated()
  const [view, setView] = useState(start)
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('All')
  const [focus, setFocus] = useState(data.points[0])
  const [page, setPage] = useState(0)
  const filtered = useMemo(
    () =>
      data.points.filter(
        (p) =>
          (kind === 'All' || kind === p.kind) &&
          (p.name + ' ' + p.area).toLowerCase().includes(query.toLowerCase().trim()),
      ),
    [query, kind, data.points],
  )
  const chosen = filtered.find((p) => p.id === focus.id) ?? filtered[0]
  const pointer = useRef<{ x: number; y: number; view: View; scale: number } | null>(null)
  function down(e: PointerEvent<SVGSVGElement>) {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    pointer.current = {
      x: e.clientX,
      y: e.clientY,
      view,
      scale: 1000 / (e.currentTarget.getBoundingClientRect().width * view.zoom),
    }
  }
  function move(e: PointerEvent<SVGSVGElement>) {
    const p = pointer.current
    if (!p) return
    setView(
      clamp({
        ...view,
        x: p.view.x - (e.clientX - p.x) * p.scale,
        y: p.view.y - (e.clientY - p.y) * p.scale,
      }),
    )
  }
  function choose(p: Place) {
    setFocus(p)
    setPage(Math.floor(filtered.findIndex((row) => row.id === p.id) / 6))
    setView(clamp({ x: p.x, y: p.y, zoom: Math.max(2, view.zoom) }))
  }
  function pan(key: string) {
    const directions: Record<string, [number, number]> = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    }
    const delta = directions[key]
    if (!delta) return false
    setView(
      clamp({
        ...view,
        x: view.x + (delta[0] * 60) / view.zoom,
        y: view.y + (delta[1] * 60) / view.zoom,
      }),
    )
    return true
  }
  function reset() {
    setPage(0)
    setView(start)
  }
  return (
    <main>
      <title>Explore New Vale | Common Ground</title>
      <section className="split top">
        <h1>Explore New Vale</h1>
        <div className="actions">
          {['All', ...kinds].map((k, i) => (
            <button
              disabled={!ready}
              aria-pressed={kind === k}
              key={k}
              onClick={() => {
                setKind(k)
                reset()
              }}
            >
              {i > 0 && <i className={'dot k' + (i - 1)} />}
              {k}
            </button>
          ))}
        </div>
      </section>
      <div className="mapFrame panel">
        <section className="sidebar">
          <input
            type="search"
            disabled={!ready}
            aria-label="Find a place"
            placeholder="Name or neighborhood"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              reset()
            }}
          />
          <p className="fine" role="status">
            {filtered.length} places
          </p>
          <div className="list">
            {filtered.slice(page * 6, page * 6 + 6).map((p) => (
              <button
                aria-pressed={chosen?.id === p.id}
                className="place"
                disabled={!ready}
                key={p.id}
                onClick={() => choose(p)}
              >
                <i className={'dot k' + kinds.indexOf(p.kind)} />
                <span>
                  <strong>{p.name}</strong>
                  <small>{p.area}</small>
                </span>
                <span aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
          {!filtered.length && <p className="empty">No places match.</p>}
          {filtered.length > 6 && (
            <div className="split pages">
              <button
                aria-label="Previous"
                disabled={!ready || !page}
                onClick={() => setPage(page - 1)}
              >
                ←
              </button>
              <span className="fine">
                {page + 1} / {Math.ceil(filtered.length / 6)}
              </span>
              <button
                aria-label="Next"
                disabled={!ready || page * 6 + 6 >= filtered.length}
                onClick={() => setPage(page + 1)}
              >
                →
              </button>
            </div>
          )}
        </section>
        <section className="map">
          <div className="split controls">
            <div className="actions">
              <button
                onClick={() => setView(clamp({ ...view, zoom: view.zoom - 0.5 }))}
                disabled={!ready || view.zoom === 1}
                aria-label="Zoom out"
              >
                −
              </button>
              <span className="mono">{Math.round(view.zoom * 100)}%</span>
              <button
                onClick={() => setView(clamp({ ...view, zoom: view.zoom + 0.5 }))}
                disabled={!ready || view.zoom === 5}
                aria-label="Zoom in"
              >
                +
              </button>
            </div>
            <button disabled={!ready} onClick={() => setView(start)}>
              Fit city
            </button>
          </div>
          <svg
            className="city"
            aria-disabled={!ready}
            tabIndex={ready ? 0 : -1}
            aria-label="New Vale map. Zoom in and drag or use arrow keys. Choose a place from the list."
            role="img"
            viewBox={box(view)}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={() => (pointer.current = null)}
            onPointerCancel={() => (pointer.current = null)}
            onKeyDown={(e) => {
              if (pan(e.key)) e.preventDefault()
            }}
          >
            <Base />
            <Markers points={filtered} choose={choose} />
            {chosen && (
              <g
                className="target"
                transform={
                  'translate(' + chosen.x + ' ' + chosen.y + ') scale(' + 1 / view.zoom + ')'
                }
              >
                <circle r="20" fill="#fff" stroke="#20312b" strokeWidth="3" />
                <circle r="12" className={'k' + kinds.indexOf(chosen.kind)} />
              </g>
            )}
          </svg>
          <div className="selected">
            <p className="kicker">Selected place</p>
            <h2>{chosen?.name ?? 'No selection'}</h2>
            {chosen && (
              <p className="fine">
                {chosen.kind} · {chosen.area} · Grid {chosen.x}, {chosen.y}
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
