import { randomUUID } from 'node:crypto'
import { database, atomic } from './db.server.ts'
import { cookie, setCookie } from './request.server.ts'
import type { Snapshot } from './poll.ts'
const db = database(
  'poll',
  `CREATE TABLE IF NOT EXISTS vote(voter TEXT PRIMARY KEY,choice TEXT);
CREATE TABLE IF NOT EXISTS meta(id INTEGER PRIMARY KEY,revision INTEGER NOT NULL);
INSERT OR IGNORE INTO meta VALUES(1,0);`,
)
export function voter(request: Request) {
  const id = cookie(request, 'showhands')
  return /^[a-f0-9-]{36}$/.test(id) ? id : ''
}
const revisionQuery = db.prepare('SELECT revision FROM meta WHERE id=1')
export function currentRevision() {
  return Number(revisionQuery.get()!.revision)
}
export function snapshot(): Snapshot {
  const row = db
    .prepare(
      `SELECT
  (SELECT revision FROM meta WHERE id=1) AS revision,
  11+count(*) FILTER(WHERE choice='print') AS a,
  8+count(*) FILTER(WHERE choice='paper') AS b,
  6+count(*) FILTER(WHERE choice='book') AS c FROM vote`,
    )
    .get()!
  const counts = [Number(row.a), Number(row.b), Number(row.c)]
  return { counts, total: counts[0] + counts[1] + counts[2], revision: Number(row.revision) }
}
export function initial(request: Request, headers: Headers) {
  const id = voter(request)
  if (!id) setCookie(headers, request, 'showhands', randomUUID())
  const selection = id ? db.prepare('SELECT choice FROM vote WHERE voter=?').get(id)?.choice : null
  return { initial: snapshot(), selected: String(selection ?? '') }
}
export function vote(id: string, key: string) {
  return atomic(db, () => {
    const result = db
      .prepare(
        'INSERT INTO vote VALUES(?,?) ON CONFLICT(voter) DO UPDATE SET choice=excluded.choice WHERE choice<>excluded.choice',
      )
      .run(id, key)
    if (result.changes) db.exec('UPDATE meta SET revision=revision+1 WHERE id=1')
    return snapshot()
  })
}
