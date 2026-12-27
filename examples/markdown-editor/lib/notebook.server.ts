import { database } from './db.server.ts'
const initial = `# Notes from the coast

The first ferry leaves before the town wakes up. By the time we reach the lighthouse, the mist has lifted off the water.

## On the packing list

- Pocket notebook
- A roll of film
- Coffee for the crossing

> Save a page for the return trip.

Watch for **herons** along the far bank.`
const db = database(
  'notebook',
  'CREATE TABLE IF NOT EXISTS draft(id INTEGER PRIMARY KEY,body TEXT NOT NULL,version INTEGER NOT NULL)',
)
db.prepare('INSERT OR IGNORE INTO draft VALUES(1,?,1)').run(initial)
export type Revision = { body: string; version: number }
export function current() {
  return db.prepare('SELECT body,version FROM draft WHERE id=1').get() as Revision
}
export function save(body: string, version: number) {
  return db
    .prepare(
      'UPDATE draft SET body=?, version=version+1 WHERE id=1 AND version=? RETURNING body,version',
    )
    .get(body, version) as Revision | undefined
}
