import { useRef, useState, type PointerEvent, type KeyboardEvent } from 'react'
import { useHydrated } from 'vessel-react'
import { colors, forms, begin, place, record, undo, redo, svg, d, type Shape } from '../lib/model'
export default function Studio() {
  const ready = useHydrated()
  const [doc, setDoc] = useState(begin)
  const [active, setActive] = useState(8)
  const [ghost, setGhost] = useState<Shape | null>(null)
  const drag = useRef<{ id: number; x: number; y: number; scale: number; shape: Shape } | null>(
    null,
  )
  const fresh = useRef(12)
  const objects = doc.present
  const selected = objects.find((s) => s.id === active) ?? objects.at(-1)!
  const current = ghost ?? selected
  function patch(value: Shape) {
    setDoc((before) =>
      record(
        before,
        before.present.map((s) => (s.id === value.id ? value : s)),
      ),
    )
  }
  function add(kind: Shape['kind']) {
    const id = fresh.current++,
      n = (id % 6) * 22
    const item = {
      id,
      kind,
      x: 245 + n,
      y: 172 + n,
      w: 147,
      h: kind === 'Arch' ? 218 : 147,
      fill: colors[id % colors.length],
    }
    setDoc(record(doc, [...objects, item]))
    setActive(id)
  }
  function down(e: PointerEvent<SVGSVGElement>) {
    if (e.button !== 0 || drag.current) return
    const s = objects.find((s) => s.id === Number((e.target as Element).getAttribute('data-shape')))
    if (!s || s.id === 1) return
    e.currentTarget.focus({ preventScroll: true })
    e.currentTarget.setPointerCapture(e.pointerId)
    setActive(s.id)
    drag.current = {
      shape: s,
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      scale: 900 / e.currentTarget.getBoundingClientRect().width,
    }
  }
  function position(e: PointerEvent<SVGSVGElement>) {
    const p = drag.current
    if (!p || p.id !== e.pointerId) return null
    return place(
      p.shape,
      p.shape.x + (e.clientX - p.x) * p.scale,
      p.shape.y + (e.clientY - p.y) * p.scale,
    )
  }
  function up(e: PointerEvent<SVGSVGElement>) {
    const next = position(e)
    if (!next) return
    const initial = drag.current!.shape
    if (next.x !== initial.x || next.y !== initial.y) patch(next)
    setGhost(null)
    drag.current = null
  }
  function remove() {
    if (selected.id === 1) return
    const rest = objects.filter((s) => s.id !== selected.id)
    setDoc(record(doc, rest))
    setActive(rest.at(-1)!.id)
  }
  function key(e: KeyboardEvent) {
    if (drag.current) return
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault()
      setDoc(e.shiftKey ? redo : undo)
      return
    }
    if (selected.id === 1) return
    if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault()
      remove()
      return
    }
    const step = e.shiftKey ? 10 : 1
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const delta = moves[e.key]
    if (delta) {
      e.preventDefault()
      patch(place(selected, selected.x + delta[0], selected.y + delta[1]))
    }
  }
  function download() {
    const href = URL.createObjectURL(new Blob([svg(objects)], { type: 'image/svg+xml' }))
    const link = document.createElement('a')
    link.href = href
    link.download = 'cutout.svg'
    link.click()
    setTimeout(() => URL.revokeObjectURL(href), 1000)
  }
  const id = selected.id
  return (
    <main>
      <title>Cutout | Print studio</title>
      <div className="split tools">
        <h1>Print studio</h1>
        <div className="actions">
          <button disabled={!doc.past.length} onClick={() => setDoc(undo)}>
            Undo
          </button>
          <button disabled={!doc.future.length} onClick={() => setDoc(redo)}>
            Redo
          </button>
          <button disabled={!ready} className="primary" onClick={download}>
            Export SVG ↓
          </button>
        </div>
      </div>
      <div className="artboard panel">
        <div className="surface">
          <div className="actions forms">
            {forms.map((k) => (
              <button disabled={!ready} key={k} onClick={() => add(k)}>
                <i aria-hidden="true" className={'form ' + k} />
                {k}
              </button>
            ))}
          </div>
          <svg
            className="canvas"
            aria-disabled={!ready}
            tabIndex={ready ? 0 : -1}
            role="group"
            aria-label="Print canvas. Use arrow keys to nudge the selected object."
            viewBox="0 0 900 600"
            onKeyDown={key}
            onPointerDown={down}
            onPointerMove={(e) => {
              if (drag.current) setGhost(position(e))
            }}
            onPointerUp={up}
            onPointerCancel={() => {
              drag.current = null
              setGhost(null)
            }}
          >
            {objects.map((item) => {
              const shown = item.id === ghost?.id ? ghost : item
              return (
                <path
                  key={item.id}
                  data-shape={item.id}
                  d={d(shown)}
                  transform={'translate(' + shown.x + ' ' + shown.y + ')'}
                  fill={shown.fill}
                />
              )
            })}
            {id !== 1 && (
              <g className="handle">
                <rect
                  x={current.x}
                  y={current.y}
                  width={current.w}
                  height={current.h}
                  fill="none"
                  stroke="#482dfa"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
                {[0, current.w].map((x) =>
                  [0, current.h].map((y) => (
                    <rect
                      key={x + '-' + y}
                      width="10"
                      height="10"
                      x={current.x + x - 5}
                      y={current.y + y - 5}
                      fill="#fff"
                      stroke="#482dfa"
                      strokeWidth="2"
                    />
                  )),
                )}
              </g>
            )}
          </svg>
          <p className="fine">
            Drag a shape or focus the print and use the arrow keys. Hold Shift to move 10 pixels.
          </p>
        </div>
        <aside className="stack">
          <label className="field">
            Selected layer
            <select
              disabled={!ready}
              value={id}
              onChange={(e) => setActive(Number(e.currentTarget.value))}
            >
              {[...objects].reverse().map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id === 1 ? 'Background' : s.kind + ' ' + s.id}
                </option>
              ))}
            </select>
          </label>
          <div className="coords">
            <span data-testid="x">X {current.x}</span>
            <span>Y {current.y}</span>
            <span>W {current.w}</span>
            <span>H {current.h}</span>
          </div>
          <h2>Fill</h2>
          <div className="palette">
            {colors.map((fill) => (
              <button
                key={fill}
                disabled={!ready}
                style={{ background: fill }}
                aria-label={'Set fill ' + fill}
                aria-pressed={fill === selected.fill}
                onClick={() => patch({ ...selected, fill })}
              />
            ))}
          </div>
          <div className="swatch mono">{selected.fill.toUpperCase()}</div>
          <button
            disabled={!ready || id === 1 || selected === objects.at(-1)}
            onClick={() => setDoc(record(doc, [...objects.filter((s) => s.id !== id), selected]))}
          >
            Bring to front
          </button>
          <button className="danger" disabled={!ready || id === 1} onClick={remove}>
            Delete layer
          </button>
          <span className="fine">
            {objects.length} layers · {doc.past.length} undo{' '}
            {doc.past.length === 1 ? 'step' : 'steps'}
          </span>
        </aside>
      </div>
    </main>
  )
}
