import type { ActionContext, LoadContext, PageProps } from 'vessel-react'
import { schedule, update } from '../lib/slots.server'
export function load({ request }: LoadContext) {
  return schedule(request)
}
export function action({ request, headers, formData }: ActionContext) {
  return update(request, headers, formData)
}
export default function Sessions({ data, actionData }: PageProps<typeof load, typeof action>) {
  return (
    <main>
      <title>Book a session | Wheelhouse</title>
      <section className="welcome">
        <div className="lead">
          <p className="kicker">Saturday / Open studio</p>
          <h1>A morning in clay.</h1>
          <p>
            Four classes, one open seat in each. Reserve a spot for yourself. All materials
            included.
          </p>
        </div>
        <div className="still" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </section>
      {actionData && (
        <p className="notice" role="alert">
          {actionData.error}
        </p>
      )}
      {data.alias && (
        <p role="status" className="notice">
          Your seat is reserved, <strong>{data.alias}</strong>. You can cancel here in this browser.
        </p>
      )}
      <div className="stack">
        {data.slots.map((slot) => (
          <article className="panel session" key={slot.key}>
            <div className="time">{slot.time}</div>
            <div className="info">
              <p className="kicker">{slot.type}</p>
              <h2>{slot.title}</h2>
              <p className="muted">{slot.description}</p>
            </div>
            {slot.mine ? (
              <form method="post">
                <input type="hidden" name="slot" value={slot.key} />
                <button name="intent" value="cancel">
                  Cancel reservation
                </button>
              </form>
            ) : slot.taken ? (
              <span className="tag">Fully booked</span>
            ) : data.alias ? (
              <span className="fine">One class per guest</span>
            ) : (
              <form method="post" className="actions">
                <label>
                  <span className="sr">{'Nickname for ' + slot.title}</span>
                  <input
                    name="alias"
                    placeholder="Nickname"
                    minLength={2}
                    maxLength={30}
                    required
                  />
                </label>
                <button
                  name="slot"
                  value={slot.key}
                  className="primary"
                  aria-label={'Reserve ' + slot.title}
                >
                  Reserve
                </button>
              </form>
            )}
          </article>
        ))}
      </div>
    </main>
  )
}
