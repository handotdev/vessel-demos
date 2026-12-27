import { DatabaseSync } from 'node:sqlite'
import { onShutdown } from 'vessel-react/server'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

// Keep the demo database outside the public folder.
export function database(name: string, schema: string) {
  const dir = process.env.DEMO_DATA_DIR || join(process.cwd(), '.data')
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(join(dir, name + '.sqlite'))
  onShutdown(() => db.close())
  db.exec('PRAGMA busy_timeout=3000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;')
  db.exec(schema)
  return db
}
export function atomic<T>(db: DatabaseSync, work: () => T): T {
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = work()
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}
