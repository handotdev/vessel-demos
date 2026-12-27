import { database, atomic } from './db.server.ts'
import { readObject, failure } from './request.server.ts'
import { validate, next, etag, type Parcel } from './model.ts'
const db = database(
  'parcel',
  `CREATE TABLE IF NOT EXISTS parcel(id INTEGER PRIMARY KEY,city TEXT NOT NULL,label TEXT NOT NULL,stage TEXT NOT NULL,version INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS receipt(nonce TEXT PRIMARY KEY,payload TEXT NOT NULL,original TEXT NOT NULL);
INSERT OR IGNORE INTO parcel VALUES(8001,'Portland','Linen samples','In transit',2);
INSERT OR IGNORE INTO parcel VALUES(8002,'Boise','Studio catalog','Packed',1);`,
)
export function recent() {
  return db.prepare('SELECT * FROM parcel ORDER BY id DESC LIMIT 12').all() as Parcel[]
}
export function byID(raw: string) {
  if (!/^[1-9]\d{0,11}$/.test(raw)) return undefined
  return db.prepare('SELECT * FROM parcel WHERE id=?').get(Number(raw)) as Parcel | undefined
}
export function send(item: Parcel, status = 200, extra: Record<string, string> = {}) {
  return Response.json(item, {
    status,
    headers: { 'Cache-Control': 'no-store', ETag: etag(item), ...extra },
  })
}
export async function create(request: Request) {
  const data = await readObject(request)
  if (data instanceof Response) return data
  const nonce = request.headers.get('Idempotency-Key') || ''
  if (!/^[a-zA-Z0-9_-]{8,80}$/.test(nonce))
    return failure(
      400,
      'Provide an Idempotency-Key of 8 to 80 letters, numbers, underscores or hyphens.',
    )
  const payload = validate(data)
  if (!payload) return failure(422, 'Choose a listed city and a label of 2 to 60 characters.')
  const encoded = JSON.stringify(payload)
  return atomic(db, () => {
    const prior = db.prepare('SELECT * FROM receipt WHERE nonce=?').get(nonce)
    if (prior) {
      if (prior.payload !== encoded)
        return failure(409, 'This key was already used with a different parcel.')
      const item = JSON.parse(String(prior.original)) as Parcel
      return send(item, 200, {
        'Idempotency-Replayed': 'true',
        Location: '/api/parcels/' + item.id,
      })
    }
    const fresh = db
      .prepare("INSERT INTO parcel(city,label,stage,version) VALUES(?,?,'Packed',1) RETURNING *")
      .get(payload.city, payload.label) as Parcel
    db.prepare('INSERT INTO receipt VALUES(?,?,?)').run(nonce, encoded, JSON.stringify(fresh))
    return send(fresh, 201, { Location: '/api/parcels/' + fresh.id })
  })
}
export async function advance(request: Request, id: string) {
  const data = await readObject(request)
  if (data instanceof Response) return data
  return atomic(db, () => {
    const current = byID(id)
    if (!current) return failure(404, 'Parcel not found.')
    const tag = request.headers.get('if-match')
    if (!tag) return failure(428, 'Include the current ETag in If-Match.')
    if (etag(current) !== tag) return failure(412, 'The shipment changed. Refresh and try again.')
    const stage = next(current.stage)
    if (!stage || data.stage !== stage) return failure(409, 'Move one step forward at a time.')
    const updated = db
      .prepare('UPDATE parcel SET stage=?,version=version+1 WHERE id=? RETURNING *')
      .get(stage, current.id) as Parcel
    return send(updated)
  })
}
