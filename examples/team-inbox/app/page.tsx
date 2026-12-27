import { useState } from 'react'
import { useHydrated } from 'vessel-react'
import { Link, type ActionContext, type LoadContext, type PageProps } from 'vessel-react'
import { inbox, act } from '../lib/inbox.server'
export function load({ request }: LoadContext) {
  return inbox(request)
}
export function action(ctx: ActionContext) {
  return act(ctx)
}
export default function Desk({ data, actionData, pending }: PageProps<typeof load, typeof action>) {
  const ready = useHydrated()
  const { me, active, notes } = data
  const [filter, setFilter] = useState(data.filter)
  const threads = data.threads.filter((t) =>
    (t.subject + ' ' + t.customer).toLowerCase().includes(filter.trim().toLowerCase()),
  )
  return (
    <main>
      <title>{active.subject + ' | Daylight'}</title>
      <section className="split account">
        <div>
          <p className="kicker">
            {me.name} / {me.canWrite ? 'Agent' : 'Viewer'}
          </p>
          <h1>{me.team} inbox</h1>
        </div>
        <form className="actions" method="post">
          <select aria-label="Demo account" name="account" defaultValue={me.id}>
            {data.accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} · {a.team} {a.canWrite ? 'agent' : 'viewer'}
              </option>
            ))}
          </select>
          <button disabled={pending} name="intent" value="switch">
            Switch
          </button>
        </form>
      </section>
      <div className="panel workspace">
        <nav aria-label="Conversations" className="threads">
          <input
            type="search"
            disabled={!ready}
            maxLength={60}
            aria-label="Filter inbox"
            value={filter}
            placeholder="Find a conversation"
            onChange={(e) => setFilter(e.target.value)}
          />
          {!threads.length && <p className="empty">No matches</p>}
          {threads.map((t) => (
            <Link
              key={t.id}
              href={'/?ticket=' + t.id + (filter ? '&q=' + encodeURIComponent(filter) : '')}
              aria-current={active.id === t.id ? 'page' : undefined}
            >
              <span className="avatar">{t.initials}</span>
              <span>
                <strong>{t.customer}</strong>
                <span className="subject">{t.subject}</span>
              </span>
            </Link>
          ))}
        </nav>
        <section className="pad stack thread">
          <div className="split">
            <p className="kicker">Ticket #{active.id}</p>
            <span className="tag">{active.type}</span>
          </div>
          <h2>{active.subject}</h2>
          <article className="bubble">
            <strong>{active.customer}</strong>
            <p>{active.body}</p>
          </article>
          <div aria-live="polite" className="stack replies">
            {notes.map((note) => (
              <article className="bubble response" key={note.id}>
                <strong>{note.author}</strong>
                <p>{note.body}</p>
              </article>
            ))}
          </div>
          {actionData && <p role="alert">{actionData.error}</p>}
          {me.canWrite ? (
            <form method="post" className="stack" key={active.id + '-' + notes.length}>
              <input type="hidden" name="ticket" value={active.id} />
              <label className="field">
                Reply
                <textarea
                  name="note"
                  rows={3}
                  required
                  maxLength={1000}
                  placeholder="Write a reply…"
                />
              </label>
              <div className="split">
                <span className="fine">Saved here only. No email is sent.</span>
                <button className="primary" disabled={pending}>
                  {pending ? 'Saving…' : 'Save reply'}
                </button>
              </div>
            </form>
          ) : (
            <p className="notice">Read-only access. Switch to an agent to reply.</p>
          )}
        </section>
      </div>
    </main>
  )
}
