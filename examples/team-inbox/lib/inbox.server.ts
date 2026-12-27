import { randomUUID } from 'node:crypto'
import { database, atomic } from './db.server.ts'
import { cookie, setCookie } from './request.server.ts'
import type { ActionContext } from 'vessel-react'
const accounts = [
  { id: 'mara', name: 'Mara', team: 'North', canWrite: true },
  { id: 'lin', name: 'Lin', team: 'South', canWrite: true },
  { id: 'pax', name: 'Pax', team: 'North', canWrite: false },
]
const tickets = [
  {
    id: 101,
    team: 'North',
    customer: 'Amal Noor',
    initials: 'AN',
    subject: 'Change a delivery window',
    type: 'Delivery',
    body: 'Is there a way to move my delivery to Friday? I will be at the studio after lunch.',
  },
  {
    id: 102,
    team: 'North',
    customer: 'Leo Diaz',
    initials: 'LD',
    subject: 'A missing care card',
    type: 'Packaging',
    body: 'My tea set arrived without the care card. Could I get another copy?',
  },
  {
    id: 103,
    team: 'North',
    customer: 'Kai Chen',
    initials: 'KC',
    subject: 'Color samples',
    type: 'Products',
    body: 'Can you send samples of the new spring glazes?',
  },
  {
    id: 201,
    team: 'South',
    customer: 'Sam Park',
    initials: 'SP',
    subject: 'Workshop guest list',
    type: 'Events',
    body: 'Could we add one more name to the guest list for the print workshop?',
  },
  {
    id: 202,
    team: 'South',
    customer: 'Rosa Gray',
    initials: 'RG',
    subject: 'Collecting a gift order',
    type: 'Pickup',
    body: 'My sister will collect my order tomorrow. Can she bring my order code?',
  },
  {
    id: 203,
    team: 'South',
    customer: 'Nico Kim',
    initials: 'NK',
    subject: 'Print sizes',
    type: 'Products',
    body: 'Is the coastal print available in a smaller edition?',
  },
]
const db = database(
  'desk',
  `CREATE TABLE IF NOT EXISTS session(key TEXT PRIMARY KEY,actor TEXT NOT NULL,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS note(id INTEGER PRIMARY KEY,ticket INTEGER NOT NULL,author TEXT NOT NULL,body TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS notes ON note(ticket,id);`,
)
function actor(request: Request) {
  const key = cookie(request, 'daylight')
  // This fixture opens on Mara for a new visitor. An expired session cannot post.
  if (!key) return accounts[0]
  const record = db
    .prepare('SELECT actor FROM session WHERE key=? AND expires>?')
    .get(key, Date.now())
  return accounts.find((a) => a.id === record?.actor) ?? accounts[2]
}
export function inbox(request: Request) {
  const me = actor(request)
  const visible = tickets.filter((t) => t.team === me.team)
  const id = new URL(request.url).searchParams.get('ticket')
  const active = id === null ? visible[0] : visible.find((item) => String(item.id) === id)
  if (!active) throw new Response('Ticket not found', { status: 404 })
  const notes = db
    .prepare('SELECT id,author,body FROM note WHERE ticket=? ORDER BY id')
    .all(active.id) as { id: number; author: string; body: string }[]
  const filter = (new URL(request.url).searchParams.get('q') ?? '').slice(0, 60)
  return {
    me,
    accounts,
    filter,
    threads: visible.map(({ id, subject, customer, initials }) => ({
      id,
      subject,
      customer,
      initials,
    })),
    active,
    notes,
  }
}
export function act({ request, headers, formData }: ActionContext) {
  if (formData.get('intent') === 'switch') {
    const person = accounts.find((a) => a.id === formData.get('account'))
    if (!person) return { error: 'Choose a demo identity.' }
    const key = randomUUID()
    atomic(db, () => {
      db.prepare('DELETE FROM session WHERE key=? OR expires<=?').run(
        cookie(request, 'daylight'),
        Date.now(),
      )
      db.prepare('INSERT INTO session VALUES(?,?,?)').run(key, person.id, Date.now() + 3600000)
    })
    setCookie(headers, request, 'daylight', key)
    return new Response(null, { status: 303, headers: { Location: '/' } })
  }
  const who = actor(request)
  if (!who.canWrite) throw new Response('Read-only account', { status: 403 })
  const ticket = tickets.find((t) => t.team === who.team && String(t.id) === formData.get('ticket'))
  if (!ticket) throw new Response('Ticket not found', { status: 404 })
  const note = formData.get('note')?.trim() ?? ''
  if (note.length < 2 || note.length > 1000)
    return { error: 'Enter a reply of 2 to 1,000 characters.' }
  db.prepare('INSERT INTO note(ticket,author,body) VALUES(?,?,?)').run(ticket.id, who.name, note)
}
