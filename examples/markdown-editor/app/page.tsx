import { useEffect, useState, useRef } from 'react'
import Markdown from 'react-markdown'
import type { PageProps } from 'vessel-react'
import { current } from '../lib/notebook.server'
import type { Revision } from '../lib/notebook.server'
import { remember, recover } from '../lib/recovery'
import { json, RequestError, message } from '../lib/json'
export function load() {
  return current()
}
export default function Draft({ data }: PageProps<typeof load>) {
  const [base, setBase] = useState<Revision>(data)
  const [body, setBody] = useState(data.body)
  const [conflict, setConflict] = useState<Revision | null>(null)
  const [problem, setProblem] = useState('')
  const [saving, setSaving] = useState(false)
  const [mode, setMode] = useState('Split')
  const [ready, setReady] = useState(false)
  const editor = useRef<HTMLTextAreaElement>(null)
  const inflight = useRef(false)
  const dirty = body !== base.body
  const words = body.trim().split(/\s+/).filter(Boolean).length
  useEffect(() => {
    const draft = recover(window, data)
    if (draft) {
      setBase(draft.base)
      setBody(draft.body)
      setConflict(draft.conflict)
    }
    setReady(true)
  }, [])
  useEffect(() => {
    if (!ready) return
    remember(window, dirty || saving || conflict ? { base, body } : null)
  }, [ready, base, body, dirty, saving, conflict])
  async function persist() {
    if (inflight.current || !dirty || conflict) return
    inflight.current = true
    setSaving(true)
    setProblem('')
    try {
      const result = await json<Revision>('/api/document', {
        method: 'PUT',
        body: { body, version: base.version },
      })
      setBase(result)
    } catch (e) {
      if (e instanceof RequestError && e.status === 409) setConflict(e.response.current as Revision)
      else setProblem(message(e))
    } finally {
      inflight.current = false
      setSaving(false)
    }
  }
  useEffect(() => {
    if (!dirty || saving || problem || conflict) return
    const timer = setTimeout(persist, 450)
    return () => clearTimeout(timer)
  }, [base, body, dirty, saving, problem, conflict])
  useEffect(() => {
    if (!dirty && !saving) return
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty, saving])
  function resolve(useServer: boolean) {
    if (!conflict) return
    setBase(conflict)
    if (useServer) setBody(conflict.body)
    setConflict(null)
  }
  function insert(mark: string) {
    const field = editor.current
    if (!field) return
    const start = field.selectionStart,
      end = field.selectionEnd
    const text = body.slice(start, end) || 'text'
    const next = body.slice(0, start) + mark + text + mark + body.slice(end)
    if (next.length > 50000) return
    setBody(next)
    requestAnimationFrame(() => {
      field.focus()
      field.setSelectionRange(start + mark.length, start + mark.length + text.length)
    })
  }
  const state = conflict
    ? 'Conflict'
    : problem
      ? 'Save failed'
      : saving
        ? 'Saving…'
        : dirty
          ? 'Unsaved'
          : 'Saved · v' + base.version
  return (
    <main data-ready={ready}>
      <title>Shared draft | Folio</title>
      <div className="split title">
        <div>
          <p className="kicker">Notebook 01</p>
          <h1>Field journal</h1>
        </div>
        <div className="actions">
          <span className="fine" role="status">
            {ready ? state : 'Opening editor…'}
          </span>
          <button className="primary" onClick={persist} disabled={!dirty || saving || !!conflict}>
            Save now
          </button>
        </div>
      </div>
      {conflict && (
        <div className="warning stack">
          <p role="alert">A newer version was saved in another tab. Your text is still here.</p>
          <details>
            <summary>Review version {conflict.version}</summary>
            <pre>{conflict.body}</pre>
          </details>
          <div className="actions">
            <button onClick={() => resolve(true)}>Use saved version</button>
            <button onClick={() => resolve(false)}>Keep my version</button>
          </div>
        </div>
      )}
      {problem && <p role="alert">{problem} Select Save now to retry.</p>}
      <section className="panel folio">
        <div className="split toolbar">
          <div className="actions">
            {mode !== 'Preview' && (
              <>
                <button disabled={!ready} aria-label="Bold" onClick={() => insert('**')}>
                  <strong>B</strong>
                </button>
                <button disabled={!ready} aria-label="Italic" onClick={() => insert('*')}>
                  <em>I</em>
                </button>
              </>
            )}
            <span className="fine">{words} words</span>
          </div>
          <div className="actions">
            {['Write', 'Split', 'Preview'].map((value) => (
              <button
                disabled={!ready}
                key={value}
                aria-pressed={mode === value}
                onClick={() => setMode(value)}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
        <div className={'panes ' + mode.toLowerCase()}>
          {mode !== 'Preview' && (
            <textarea
              disabled={!ready}
              ref={editor}
              spellCheck={false}
              aria-label="Markdown source"
              maxLength={50000}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          )}
          {mode !== 'Write' && (
            <article tabIndex={0} aria-label="Rendered note" className="rendered">
              <Markdown
                skipHtml
                components={{
                  img: ({ alt }) => <span>{alt || 'Image'}</span>,
                  h1: ({ children }) => <h2 className="documentTitle">{children}</h2>,
                  h2: ({ children }) => <h3>{children}</h3>,
                }}
              >
                {body}
              </Markdown>
            </article>
          )}
        </div>
      </section>
      <p className="fine hint">
        Autosaves after a short pause. Open a second tab to try a conflicting edit.
      </p>
    </main>
  )
}
