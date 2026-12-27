import { database, atomic } from './db.server.ts'
import { parseIssue, phases, people, isTeam, type Team, type Issue } from './model.ts'
import { failure, readObject } from './request.server.ts'
const db = database(
  'board',
  `CREATE TABLE IF NOT EXISTS issue(
 team TEXT NOT NULL,id INTEGER NOT NULL,title TEXT NOT NULL,phase TEXT NOT NULL,assignee TEXT NOT NULL,version INTEGER NOT NULL,touched INTEGER NOT NULL,
 PRIMARY KEY (team,id));
 CREATE INDEX IF NOT EXISTS recent ON issue(team,touched DESC,id);`,
)
const subjects = [
  'keyboard navigation',
  'image uploads',
  'invite flow',
  'notifications',
  'mobile filters',
  'billing details',
  'export dialog',
  'empty states',
  'contrast settings',
  'search results',
  'table layout',
  'file previews',
  'project pins',
  'avatar picker',
  'batch actions',
  'tag labels',
  'sidebar links',
]
const verbs = [
  'Fix',
  'Polish',
  'Review',
  'Simplify',
  'Test',
  'Document',
  'Update',
  'Audit',
  'Refine',
  'Explore',
  'Prototype',
]
const areas = [
  'in the inbox',
  'on small screens',
  'on slow networks',
  'for guests',
  'after sign-in',
  'across workspaces',
  'in dark mode',
  'in drafts',
  'for owners',
  'in reports',
  'for new teams',
  'in settings',
  'when offline',
]
export function size() {
  const n = Number(process.env.DEMO_ISSUES || 3000)
  if (!Number.isInteger(n) || n < 3 || n > 50000) throw new Error('Use 3 to 50,000 issues per team')
  return n
}
function seed(team: Team) {
  if (db.prepare('SELECT 1 FROM issue WHERE team=? LIMIT 1').get(team)) return
  atomic(db, () => {
    const insert = db.prepare('INSERT OR IGNORE INTO issue VALUES(?,?,?,?,?,1,0)')
    const count = size()
    for (let i = 0; i < count; i++) {
      const offset = team === 'Orbit' ? 0 : 2
      const title =
        verbs[(i + offset) % verbs.length] +
        ' ' +
        subjects[(i * 3 + offset) % subjects.length] +
        ' ' +
        areas[(i * 5 + offset) % areas.length]
      insert.run(
        team,
        1001 + i,
        title,
        phases[i % 3],
        people[(i * 5 + Math.floor(i / 7) + offset) % people.length],
      )
    }
  })
}
const columns = 'id,title,phase,assignee,version'
export function list(team: Team) {
  seed(team)
  return db
    .prepare(`SELECT ${columns} FROM issue WHERE team=? ORDER BY touched DESC,id`)
    .all(team) as Issue[]
}
function one(team: Team, id: number) {
  return db.prepare(`SELECT ${columns} FROM issue WHERE team=? AND id=?`).get(team, id) as
    | Issue
    | undefined
}
export function loadBoard(url: string) {
  const params = new URL(url).searchParams
  const name = params.get('team')
  const team = isTeam(name) ? name : 'Orbit'
  const paged = params.get('view') === 'paged'
  const pageSize = 90
  const q = paged ? (params.get('q') ?? '').trim().slice(0, 100) : ''
  const owner = paged ? (people.find((person) => person === params.get('owner')) ?? '') : ''
  const link = (page: number) =>
    '/?' + new URLSearchParams({ team, view: 'paged', q, owner, page: String(page) })
  if (!paged) {
    const issues = list(team)
    return {
      team,
      issues,
      paged,
      count: issues.length,
      q,
      owner,
      page: 1,
      pages: 1,
      prev: '',
      next: '',
      switchTo: link(1),
    }
  }
  seed(team)
  const where =
    "WHERE team=? AND (?='' OR assignee=?) AND instr(lower('TR-' || id || ' ' || title), lower(?))>0"
  const values = [team, owner, owner, q]
  const count = Number(db.prepare('SELECT count(*) n FROM issue ' + where).get(...values)?.n)
  const pages = Math.max(1, Math.ceil(count / pageSize))
  const n = Number(params.get('page'))
  const page = Number.isInteger(n) && n > 0 ? Math.min(n, pages) : 1
  const issues = db
    .prepare(`SELECT ${columns} FROM issue ${where} ORDER BY touched DESC,id LIMIT ? OFFSET ?`)
    .all(...values, pageSize, (page - 1) * pageSize) as Issue[]
  return {
    team,
    issues,
    paged,
    count,
    q,
    owner,
    page,
    pages,
    prev: page > 1 ? link(page - 1) : '',
    next: page < pages ? link(page + 1) : '',
    switchTo: '/?team=' + team,
  }
}
export async function mutate(request: Request, create: boolean) {
  const body = await readObject(request)
  if (body instanceof Response) return body
  const { team, id, version } = body
  const edit = parseIssue(body)
  if (!isTeam(team) || !edit)
    return failure(422, 'Choose a team, assignee, status and a title of 3 to 100 characters.')
  if (!create && (!Number.isSafeInteger(id) || !Number.isSafeInteger(version)))
    return failure(422, 'Include a ticket number and revision.')
  seed(team)
  return atomic(db, () => {
    const next =
      Number(db.prepare('SELECT MAX(touched) n FROM issue WHERE team=?').get(team)?.n) + 1
    if (create) {
      const nextId = Number(db.prepare('SELECT MAX(id) n FROM issue WHERE team=?').get(team)?.n) + 1
      db.prepare('INSERT INTO issue VALUES(?,?,?,?,?,1,?)').run(
        team,
        nextId,
        edit.title,
        edit.phase,
        edit.assignee,
        next,
      )
      return Response.json(one(team, nextId), { status: 201 })
    }
    const updated = db
      .prepare(
        'UPDATE issue SET title=?,phase=?,assignee=?,version=version+1,touched=? WHERE team=? AND id=? AND version=?',
      )
      .run(edit.title, edit.phase, edit.assignee, next, team, id as number, version as number)
    const current = one(team, id as number)
    if (!current) return failure(404, 'Ticket missing.')
    if (!updated.changes)
      return Response.json(
        { error: 'Someone edited this issue. The latest version is back on the board.', current },
        { status: 409 },
      )
    return Response.json(current)
  })
}
