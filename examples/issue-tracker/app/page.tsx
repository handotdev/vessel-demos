import { useHydrated } from 'vessel-react'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import type { LoadContext, PageProps } from 'vessel-react'
import { loadBoard } from '../lib/board.server'
import { matches, merge, people, phases, type Issue, type Phase, type Edit } from '../lib/model'
import { json, message, RequestError } from '../lib/json'
export function load({ request }: LoadContext) {
  return loadBoard(request.url)
}

type ColumnProps = {
  phase: Phase
  issues: Issue[]
  edit: (value: Issue) => void
  move: (id: number, phase: Phase) => void
  busy: boolean
}
function Column({ phase, issues, move, edit, busy }: ColumnProps) {
  const lane = useRef<HTMLDivElement>(null)
  const [over, setOver] = useState(false)
  const virtual = useVirtualizer({
    count: issues.length,
    getScrollElement: () => lane.current,
    estimateSize: () => 133,
    overscan: 3,
    initialRect: { height: 540, width: 365 },
    getItemKey: (i) => issues[i].id,
  })
  return (
    <section
      className={'column c' + phases.indexOf(phase) + (over ? ' over' : '')}
      aria-label={phase}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        move(Number(e.dataTransfer.getData('text/plain')), phase)
      }}
    >
      <h2>
        <i className="dot" />
        {phase} <span>{issues.length}</span>
      </h2>
      <div ref={lane} className="lane" role="region" tabIndex={0} aria-label={phase + ' issues'}>
        {!issues.length && <p className="empty">No matching issues</p>}
        <div className="items" style={{ height: virtual.getTotalSize() }}>
          {virtual.getVirtualItems().map((row) => {
            const issue = issues[row.index]
            return (
              <article
                className="ticket"
                data-id={issue.id}
                key={issue.id}
                style={{ transform: 'translateY(' + row.start + 'px)' }}
                draggable={!busy}
                onDragStart={(e) => e.dataTransfer.setData('text/plain', String(issue.id))}
              >
                <div className="split">
                  <span className="mono fine">TR-{issue.id}</span>
                  <span className={'person p' + people.indexOf(issue.assignee)}>
                    {issue.assignee}
                  </span>
                </div>
                <button
                  disabled={busy}
                  className="open"
                  onClick={() => edit(issue)}
                  aria-label={'Edit TR-' + issue.id + ' ' + issue.title}
                >
                  {issue.title}
                </button>
                <select
                  className="stage"
                  aria-label={'Move TR-' + issue.id}
                  disabled={busy}
                  value={issue.phase}
                  onChange={(e) => move(issue.id, e.currentTarget.value as Phase)}
                >
                  {phases.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
function Editor({
  issue,
  save,
  cancel,
}: {
  issue: Issue | null
  save: (v: Edit) => void
  cancel: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    save({
      title: String(data.get('title')).trim(),
      assignee: data.get('assignee') as Edit['assignee'],
      phase: data.get('phase') as Phase,
    })
  }
  return (
    <dialog ref={ref} aria-labelledby="editorTitle" onCancel={cancel}>
      <form className="stack" onSubmit={submit}>
        <h2 id="editorTitle">{issue ? 'Edit TR-' + issue.id : 'New issue'}</h2>
        <label className="field">
          Issue title
          <input name="title" required minLength={3} maxLength={100} defaultValue={issue?.title} />
        </label>
        <label className="field">
          Assignee
          <select name="assignee" defaultValue={issue?.assignee}>
            {people.map((person) => (
              <option key={person}>{person}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Status
          <select name="phase" defaultValue={issue?.phase}>
            {phases.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <div className="split">
          <button type="button" onClick={cancel}>
            Cancel
          </button>
          <button className="primary">{issue ? 'Save changes' : 'Create issue'}</button>
        </div>
      </form>
    </dialog>
  )
}
export default function Board({ data }: PageProps<typeof load>) {
  const [issues, setIssues] = useState(data.issues)
  const [query, setQuery] = useState(data.q)
  const [owner, setOwner] = useState(data.owner)
  const [modal, setModal] = useState<Issue | null | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [problem, setProblem] = useState('')
  const ready = useHydrated()
  const shown = useMemo(
    () => (data.paged ? issues : issues.filter((i) => matches(i, query, owner))),
    [issues, query, owner, data.paged],
  )
  async function update(issue: Issue | null, edit: Edit) {
    if (busy) return
    const before = issues
    const optimistic = issue ? { ...issue, ...edit } : { ...edit, id: -1, version: 0 }
    setIssues(merge(before, optimistic))
    setBusy(true)
    setProblem('')
    setModal(undefined)
    setNotice('Saving…')
    try {
      const current = await json<Issue>('/api/issues', {
        method: issue ? 'PATCH' : 'POST',
        body: { ...issue, ...edit, team: data.team },
      })
      setIssues(merge(before, current))
      if (!issue && !data.paged) {
        setQuery('')
        setOwner('')
      }
      setNotice('Saved TR-' + current.id + ' · v' + current.version)
    } catch (error) {
      if (error instanceof RequestError && error.status === 409)
        setIssues(merge(before, error.response.current as Issue))
      else setIssues(before)
      setProblem(message(error))
      setNotice('')
    } finally {
      setBusy(false)
    }
  }
  function move(id: number, phase: Phase) {
    const issue = issues.find((row) => row.id === id)
    if (issue && issue.phase !== phase) void update(issue, { ...issue, phase })
  }
  return (
    <main data-ready={ready}>
      <title>{data.team + ' | Threadline'}</title>
      <section className="split tools">
        <div>
          <p className="kicker">{data.team} / Engineering</p>
          <h1>Issue board</h1>
        </div>
        <form
          className="actions"
          method="get"
          onSubmit={(event) => {
            if (!data.paged) event.preventDefault()
          }}
        >
          <input type="hidden" name="view" value="paged" />
          <input type="hidden" name="team" value={data.team} />
          <input
            name="q"
            maxLength={100}
            type="search"
            disabled={!ready && !data.paged}
            aria-label="Search issues"
            placeholder="Search by title or ID"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            name="owner"
            disabled={!ready && !data.paged}
            aria-label="Filter assignee"
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
          >
            <option value="">Everyone</option>
            {people.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          {data.paged && <button type="submit">Apply filters</button>}
          <button
            type="button"
            className="primary"
            disabled={busy || !ready}
            onClick={() => setModal(null)}
          >
            + New issue
          </button>
        </form>
      </section>
      <div className="split status">
        <div className="actions fine">
          <span data-testid="visible">
            {shown.length} of{' '}
            {data.paged ? data.count + issues.length - data.issues.length : issues.length} issues
          </span>
          <a href={data.switchTo}>{data.paged ? 'Load all' : 'Use pages'}</a>
          {data.paged && (
            <>
              {data.prev && <a href={data.prev}>Previous</a>}
              <span>
                Page {data.page} of {data.pages}
              </span>
              {data.next && <a href={data.next}>Next</a>}
            </>
          )}
        </div>
        <span role="status">{notice}</span>
        {problem && <p role="alert">{problem}</p>}
      </div>
      <div className="board">
        {phases.map((phase) => (
          <Column
            key={phase}
            phase={phase}
            issues={shown.filter((i) => i.phase === phase)}
            busy={!ready || busy}
            move={move}
            edit={setModal}
          />
        ))}
      </div>
      {modal !== undefined && (
        <Editor
          issue={modal}
          cancel={() => setModal(undefined)}
          save={(edit) => update(modal, edit)}
        />
      )}
    </main>
  )
}
