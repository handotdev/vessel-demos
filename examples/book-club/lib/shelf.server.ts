import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { onShutdown } from 'vessel-react/server'

const seed = [
  [
    'A Borrowed Garden',
    'Leon Ray',
    'A quiet little story to read outside, preferably with dirt on your hands.',
  ],
  ['Almost a Map', 'Emma Oakes', 'Two strangers make a map of a city neither of them has been to.'],
  ['Objects at Rest', 'Fia Song', 'Fourteen essays about the things we keep on our desks.'],
  [
    'Night Ferry',
    'Mara Vale',
    'Start with the last crossing and work back through a century of fog.',
  ],
  ['The Art of Mending', 'Ada Fern', 'A guide to repairing clothes, friendships and leaky roofs.'],
  [
    'The Fifth Seasoning',
    'Lou Finch',
    'Read the chapter about the blue pantry twice. Then make the soup.',
  ],
]
let db: DatabaseSync | undefined
function shelf() {
  if (db) return db
  const dir = process.env.DEMO_DATA_DIR || join(process.cwd(), '.data')
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  const connection = new DatabaseSync(join(dir, 'books.sqlite'))
  onShutdown(() => {
    connection.close()
    db = undefined
  })
  connection.exec(`
  PRAGMA busy_timeout=3000;
  CREATE TABLE IF NOT EXISTS books(
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL COLLATE NOCASE,
    author TEXT NOT NULL COLLATE NOCASE,
    note TEXT NOT NULL,
    UNIQUE(title,author)
  )
 `)
  const insert = connection.prepare(
    'INSERT INTO books(title,author,note) VALUES(?,?,?) ON CONFLICT DO NOTHING',
  )
  for (const row of seed) insert.run(...row)
  db = connection
  return db
}

export function recent() {
  return shelf()
    .prepare('SELECT id,title,author,note FROM books ORDER BY id DESC LIMIT 12')
    .all()
    .map((row) => ({
      id: Number(row.id),
      title: String(row.title),
      author: String(row.author),
      note: String(row.note),
      binding: Number(row.id) % 6,
    }))
}

function clean(value: unknown) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''
}
export function recommend(input: Record<string, unknown>) {
  const title = clean(input.title),
    author = clean(input.author),
    note = clean(input.note)
  if (!title || title.length > 70 || !author || author.length > 60 || !note || note.length > 180)
    return { error: 'Include a title, an author and a short note. Check the length of each field.' }
  const inserted = shelf()
    .prepare('INSERT INTO books(title,author,note) VALUES(?,?,?) ON CONFLICT DO NOTHING')
    .run(title, author, note)
  if (!inserted.changes) return { error: 'That book is already on the shelf.' }
  return { id: Number(inserted.lastInsertRowid) }
}
