import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useHydrated } from 'vessel-react'
type Turn = {
  prompt: string
  answer: string
  state: 'streaming' | 'complete' | 'stopped' | 'failed'
}
const ideas = [
  'A walk with a view',
  'Coffee by the canal',
  'What if it rains?',
  'Show me local art',
]
export default function Assistant() {
  const ready = useHydrated()
  const [input, setInput] = useState('')
  const [turns, setTurns] = useState<Turn[]>([])
  const [problem, setProblem] = useState('')
  const job = useRef<AbortController | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const busy = turns.at(-1)?.state === 'streaming'
  useEffect(() => () => job.current?.abort(), [])
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight
  }, [turns])
  async function ask(value: string, again = false) {
    const prompt = value.trim()
    if (!prompt || job.current) return
    const control = new AbortController()
    job.current = control
    const history = again ? turns.slice(0, -1) : turns
    const turn: Turn = { prompt, answer: '', state: 'streaming' }
    function render() {
      setTurns([...history, { ...turn }])
    }
    render()
    setInput('')
    setProblem('')
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        signal: control.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })
      if (!res.ok || !res.body) throw Error('The guide could not respond. Please retry.')
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        turn.answer += value
        render()
      }
      turn.state = 'complete'
    } catch (e) {
      if (control.signal.aborted) turn.state = 'stopped'
      else {
        turn.state = 'failed'
        setProblem(e instanceof Error ? e.message : 'Connection interrupted.')
      }
    } finally {
      job.current = null
      render()
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault()
    void ask(input)
  }
  return (
    <main>
      <title>Scout | Alder Bay</title>
      <section className="lead">
        <div className="split">
          <p className="kicker">Alder Bay / Pocket guide</p>
          {turns.length > 0 && (
            <button
              disabled={busy}
              onClick={() => {
                setTurns([])
                setProblem('')
              }}
            >
              New chat
            </button>
          )}
        </div>
        <h1>Where to today?</h1>
        <p className="muted">
          A fictional city guide with scripted replies. No model or API key required.
        </p>
      </section>
      {turns.length === 0 ? (
        <div className="ideas">
          {ideas.map((idea, i) => (
            <button disabled={!ready} key={idea} onClick={() => ask(idea)}>
              <span className="icon" aria-hidden="true">
                {['↟', '☕︎', '☂︎', '✳'][i]}
              </span>
              <span>{idea}</span>
              <span aria-hidden="true">↗</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="chat" role="region" aria-label="Conversation" tabIndex={0} ref={box}>
          {turns.map((t, i) => (
            <article key={i} className="stack turn" data-state={t.state}>
              <p className="ask">{t.prompt}</p>
              <div className="answer">
                <p className="kicker">Scout</p>
                <p className="prose">{t.answer || '…'}</p>
              </div>
              {i === turns.length - 1 && (
                <div className="actions">
                  <small role="status">
                    {t.state === 'streaming'
                      ? 'Writing…'
                      : t.state === 'complete'
                        ? 'Complete'
                        : t.state === 'failed'
                          ? 'Interrupted'
                          : 'Stopped'}
                  </small>
                  {!busy && <button onClick={() => ask(t.prompt, true)}>Retry</button>}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
      {problem && <p role="alert">{problem}</p>}
      <form onSubmit={submit} className="composer">
        <label className="sr" htmlFor="message">
          Message Scout
        </label>
        <input
          id="message"
          disabled={!ready}
          maxLength={500}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about a walk, art or coffee…"
        />
        {busy ? (
          <button type="button" onClick={() => job.current?.abort()}>
            Stop
          </button>
        ) : (
          <button className="primary" disabled={!ready || !input.trim()}>
            Send
          </button>
        )}
      </form>
    </main>
  )
}
