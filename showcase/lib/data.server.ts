import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

type Example = {
  id: string
  title: string
  name: string
  category: string
  level: string
  mode: 'full' | 'islands' | 'html'
  summary: string
  task: string
  tags: string[]
  color: string
  route: string
  live: boolean
}
const path = join(process.cwd(), '.data/bytes.json')
const bytes: Record<string, number> = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {}
const source: Example[] = JSON.parse(readFileSync(join(process.cwd(), '../catalog.json'), 'utf8'))
const modes = {
  html: 'HTML only',
  islands: 'Isolated widget',
  full: 'Full React',
}
export const items = source.map((entry) => ({
  ...entry,
  delivery: modes[entry.mode],
  bytes: bytes[entry.id] ?? null,
  tryPath: 'play/' + entry.id + entry.route + (entry.route === '/' ? '' : '/'),
  source: 'https://github.com/handotdev/vessel-demos/tree/main/examples/' + entry.id,
}))
export type Demo = (typeof items)[number]
export const version = JSON.parse(readFileSync('package.json', 'utf8')).dependencies[
  'vessel-react'
] as string
