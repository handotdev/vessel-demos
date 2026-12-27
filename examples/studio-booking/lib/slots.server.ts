import { randomUUID } from 'node:crypto'
import { database } from './db.server.ts'
import { cookie, setCookie } from './request.server.ts'

const slots = [
  [
    'wheel',
    '10:00 AM',
    'Throw a bowl',
    'Wheel throwing',
    'Start with a ball of clay and shape a breakfast bowl.',
  ],
  [
    'build',
    '11:30 AM',
    'Make a small vase',
    'Hand building',
    'Roll a slab and build a narrow vase for cut stems.',
  ],
  [
    'glaze',
    '2:00 PM',
    'Glaze a pair of cups',
    'Surface design',
    'Layer two glazes on a pair of bisque cups.',
  ],
  [
    'trim',
    '4:30 PM',
    'Trim a foot ring',
    'Finishing',
    'Learn to center, trim and sign a leather-hard pot.',
  ],
]
const db = database(
  'reserve',
  'CREATE TABLE IF NOT EXISTS booking(slot TEXT PRIMARY KEY,owner TEXT UNIQUE NOT NULL,alias TEXT NOT NULL)',
)
function ownerId(request: Request) {
  const raw = cookie(request, 'wheelhouse')
  return /^[a-f0-9-]{36}$/.test(raw) ? raw : ''
}
export function schedule(request: Request) {
  const id = ownerId(request)
  const booked = db.prepare('SELECT * FROM booking').all()
  const mine = booked.find((row) => row.owner === id)
  return {
    alias: mine ? String(mine.alias) : '',
    slots: slots.map(([key, time, title, type, description]) => {
      const match = booked.find((row) => row.slot === key)
      return { key, time, title, type, description, mine: match?.owner === id, taken: !!match }
    }),
  }
}
export function update(request: Request, headers: Headers, form: URLSearchParams) {
  const slot = form.get('slot'),
    id = ownerId(request)
  if (form.getAll('slot').length !== 1 || !slots.some((row) => row[0] === slot))
    return { error: 'Choose a listed session.' }
  if (form.get('intent') === 'cancel') {
    const removed = db.prepare('DELETE FROM booking WHERE slot=? AND owner=?').run(slot!, id)
    if (!removed.changes) return { error: 'There is no matching reservation for this browser.' }
    return
  }
  const alias = form.get('alias')?.trim() || ''
  if (form.getAll('alias').length !== 1 || alias.length < 2 || alias.length > 30)
    return { error: 'Enter a nickname of 2 to 30 characters.' }
  const who = id || randomUUID()
  // SQLite, rather than a read followed by a write, decides who gets the seat.
  const saved = db
    .prepare('INSERT INTO booking(slot,owner,alias) VALUES(?,?,?) ON CONFLICT DO NOTHING')
    .run(slot!, who, alias)
  if (!saved.changes)
    return {
      error:
        'This time was just booked or you already have a place. Choose another session or cancel first.',
    }
  if (!id) setCookie(headers, request, 'wheelhouse', who)
}
