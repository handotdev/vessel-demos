import { useState, type FormEvent } from 'react'
import { useHydrated } from 'vessel-react'
import type { PageProps } from 'vessel-react'
import { recent } from '../lib/store.server'
import { cities, next, etag, type Parcel } from '../lib/model'
import { json, message } from '../lib/json'
export function load() {
  return { items: recent() }
}
type Call = { method: string; path: string; headers?: Record<string, string>; body?: object }
const base = '/api/parcels'
export default function Console({ data }: PageProps<typeof load>) {
  const ready = useHydrated()
  const [items, setItems] = useState(data.items)
  const [selected, setSelected] = useState(data.items[0])
  const [last, setLast] = useState<Call | null>(null)
  const [traffic, setTraffic] = useState<{
    call: Call
    result: object
    status: number
    tag: string
  } | null>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  async function execute(call: Call) {
    setBusy(true)
    setProblem('')
    try {
      const response = await fetch(call.path, {
        method: call.method,
        headers: { ...(call.body ? { 'Content-Type': 'application/json' } : {}), ...call.headers },
        body: call.body ? JSON.stringify(call.body) : undefined,
      })
      const result = await response.json()
      setTraffic({ call, result, status: response.status, tag: response.headers.get('ETag') || '' })
      if (!response.ok) throw Error(result.error || 'Request failed.')
      const fresh = await json<{ items: Parcel[] }>(base)
      setItems(fresh.items)
      const current =
        fresh.items.find((item) => item.id === result.id) ??
        (await json<Parcel>(base + '/' + result.id))
      setSelected(current)
    } catch (error) {
      setProblem(message(error))
    } finally {
      setBusy(false)
    }
  }
  function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const request = {
      method: 'POST',
      path: base,
      headers: { 'Idempotency-Key': crypto.randomUUID() },
      body: { label: form.get('label'), city: form.get('city') },
    }
    setLast(request)
    void execute(request)
  }
  const target = next(selected.stage)
  return (
    <main>
      <title>Waybill | API console</title>
      <section className="lead">
        <p className="kicker">Shipping / API v1</p>
        <h1>Parcel console</h1>
        <p className="muted">
          Create a shipment, replay the request, and follow the status changes.
        </p>
      </section>
      <div className="desk">
        <div className="stack">
          <form className="panel pad stack" method="post" onSubmit={create}>
            <h2>New parcel</h2>
            <label className="field">
              Label
              <input
                name="label"
                disabled={!ready}
                required
                minLength={2}
                maxLength={60}
                defaultValue="Print samples"
              />
            </label>
            <label className="field">
              Destination
              <select name="city" disabled={!ready}>
                {cities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <div className="actions">
              <button className="primary" disabled={!ready || busy}>
                Create parcel
              </button>
              <button
                type="button"
                disabled={!ready || busy || !last}
                onClick={() => last && execute(last)}
              >
                Replay POST
              </button>
            </div>
            <p className="fine">
              Replaying uses the same request key and returns the original receipt.
            </p>
          </form>
          <section className="panel pad stack">
            <h2>Recent parcels</h2>
            {items.map((item) => (
              <button
                key={item.id}
                className="parcel"
                disabled={!ready || busy}
                aria-pressed={selected.id === item.id}
                onClick={() => execute({ path: base + '/' + item.id, method: 'GET' })}
              >
                <span>
                  #{item.id} · {item.label}
                </span>
                <small>{item.city}</small>
              </button>
            ))}
          </section>
        </div>
        <section className="stack">
          <div className="panel pad stack">
            <div className="split">
              <p className="kicker">Selected / #{selected.id}</p>
              <span className="tag" data-testid="stage">
                {selected.stage}
              </span>
            </div>
            <h2>
              {selected.label} → {selected.city}
            </h2>
            <div className="actions">
              {target && (
                <button
                  disabled={!ready || busy}
                  onClick={() =>
                    execute({
                      path: base + '/' + selected.id,
                      method: 'PATCH',
                      headers: { 'If-Match': etag(selected) },
                      body: { stage: target },
                    })
                  }
                >
                  Mark {target}
                </button>
              )}
              <button
                disabled={!ready || busy}
                onClick={() => execute({ path: base + '/' + selected.id, method: 'GET' })}
              >
                Refresh
              </button>
            </div>
            {problem && <p role="alert">{problem}</p>}
          </div>
          <article className="terminal stack">
            <div className="split">
              <h2>{traffic ? 'Last exchange' : 'Current record'}</h2>
              <span role="status" className="mono">
                {busy ? 'Sending…' : traffic ? 'HTTP ' + traffic.status : 'From loader'}
              </span>
            </div>
            {traffic && (
              <>
                <pre>
                  {traffic.call.method +
                    ' ' +
                    traffic.call.path +
                    '\n' +
                    Object.entries(traffic.call.headers ?? {})
                      .map(([k, v]) => k + ': ' + v)
                      .join('\n') +
                    (traffic.call.body ? '\n\n' + JSON.stringify(traffic.call.body, null, 2) : '')}
                </pre>
                <hr />
                <small>Response · ETag {traffic.tag}</small>
              </>
            )}
            <pre>{JSON.stringify(traffic?.result ?? selected, null, 2)}</pre>
          </article>
        </section>
      </div>
    </main>
  )
}
