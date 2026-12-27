import { useState, useEffect } from 'react'
import { useHydrated } from 'vessel-react'
import type { LoadContext, PageProps } from 'vessel-react'
import { initial } from '../lib/store.server'
import { choices, winner, type Snapshot } from '../lib/poll'
import { json, message, RequestError } from '../lib/json'
export function load({ request, headers }: LoadContext) {
  return initial(request, headers)
}
export default function Room({ data }: PageProps<typeof load>) {
  const ready = useHydrated()
  const [poll, setPoll] = useState(data.initial)
  const [selected, setSelected] = useState(data.selected)
  const [status, setStatus] = useState<'connecting' | 'live' | 'paused'>('connecting')
  const paused = status === 'paused'
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  function sync(next: Snapshot) {
    setPoll((old) => (old.revision > next.revision ? old : next))
  }
  useEffect(() => {
    if (paused) return
    let events: EventSource
    let warning: number | undefined
    let retry: number | undefined
    let attempts = 0
    function connect() {
      events = new EventSource('/api/poll?live=1')
      events.onmessage = (e) => {
        clearTimeout(warning)
        warning = undefined
        attempts = 0
        sync(JSON.parse(e.data))
        setStatus('live')
      }
      events.onerror = () => {
        if (events.readyState !== EventSource.CLOSED) {
          // The browser handles the usual short gap between bounded streams.
          warning ??= window.setTimeout(() => setStatus('connecting'), 1600)
          return
        }
        // A refused stream can leave the browser permanently closed.
        clearTimeout(warning)
        warning = undefined
        if (attempts >= 3) {
          setStatus('paused')
          return
        }
        setStatus('connecting')
        retry = window.setTimeout(connect, 750 * 2 ** attempts)
        attempts++
      }
    }
    connect()
    return () => {
      clearTimeout(warning)
      clearTimeout(retry)
      events.close()
    }
  }, [paused])
  async function submit(key: string) {
    setBusy(true)
    setError('')
    try {
      sync(await json<Snapshot>('/api/poll', { body: { choice: key } }))
      setSelected(key)
    } catch (error) {
      setError(
        error instanceof RequestError
          ? message(error)
          : 'We couldn’t confirm your vote. Choose the same workshop again. It will count only once.',
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <main>
      <title>Workshop vote | Show of Hands</title>
      <section className="lead">
        <div className="split">
          <p className="kicker">Next month at the studio</p>
          <span className={'live ' + (status === 'live' ? 'on' : '')} role="status">
            {paused ? 'Updates paused' : status === 'live' ? 'Live' : 'Connecting…'}
          </span>
          {paused && (
            <button type="button" onClick={() => setStatus('connecting')}>
              Reconnect
            </button>
          )}
        </div>
        <h1>Which workshop should we run next?</h1>
        <p className="muted">Pick one. You can change your vote at any time.</p>
      </section>
      <div className="stack">
        {choices.map((item, i) => {
          const percent = Math.round((100 * poll.counts[i]) / poll.total)
          return (
            <button
              key={item.key}
              className={'option choice' + i}
              aria-pressed={selected === item.key}
              disabled={!ready || busy}
              onClick={() => submit(item.key)}
            >
              <span className="letter">{String.fromCharCode(65 + i)}</span>
              <span className="label">
                <strong>{item.label}</strong>
                <small>{item.description}</small>
              </span>
              <span className="amount">
                {percent}%<small>{poll.counts[i]} votes</small>
              </span>
              <span className="progress" style={{ width: percent + '%' }} />
            </button>
          )
        })}
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="split tally" aria-live="polite">
        <strong data-testid="total">{poll.total} votes</strong>
        <span>{winner(poll)}</span>
      </div>
      <p className="fine">
        Starts with 25 sample votes. Open another browser profile to watch updates.
      </p>
    </main>
  )
}
