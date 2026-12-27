export const phases = ['Backlog', 'In progress', 'Done'] as const
export const teams = ['Orbit', 'Prism'] as const
export const people = ['Ira', 'Mina', 'Theo', 'Ari', 'Sora', 'Lee'] as const
export type Phase = (typeof phases)[number]
export type Team = (typeof teams)[number]
export type Person = (typeof people)[number]
export type Issue = { id: number; title: string; phase: Phase; assignee: Person; version: number }
export type Edit = Pick<Issue, 'title' | 'phase' | 'assignee'>
export function isTeam(value: unknown): value is Team {
  return teams.some((t) => t === value)
}
export function parseIssue(body: Record<string, unknown>): Edit | null {
  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const phase = phases.find((p) => p === body.phase)
  const assignee = people.find((p) => p === body.assignee)
  return title.length >= 3 && title.length <= 100 && phase && assignee
    ? { title, phase, assignee }
    : null
}
export function matches(issue: Issue, term: string, owner: string) {
  return (
    (!owner || issue.assignee === owner) &&
    (!term ||
      ('tr-' + issue.id + ' ' + issue.title).toLowerCase().includes(term.toLowerCase().trim()))
  )
}
export function merge(issues: Issue[], value: Issue) {
  return [value, ...issues.filter((row) => row.id !== value.id)]
}
