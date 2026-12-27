import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'

export const root = fileURLToPath(new URL('../', import.meta.url))
export const catalog = JSON.parse(readFileSync(join(root, 'catalog.json'), 'utf8'))
export const vessel = join(root, 'node_modules/vessel-react/bin/vessel.mjs')
export function example(id) {
  const app = catalog.find((entry) => entry.id === id && /^[a-z][a-z0-9-]*$/.test(id))
  if (!app)
    throw new Error(`Choose an example with npm run list. Unknown example: ${id ?? '(none)'}`)
  return app
}
export function folder(id) {
  return join(root, 'examples', example(id).id)
}
export function select(ids) {
  return ids.length ? [...new Set(ids)].map(example) : catalog
}
export function exec(cwd, cmd, args, opts = {}) {
  const result = spawnSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    timeout: 120000,
    maxBuffer: 10 * 1024 * 1024,
    ...opts,
  })
  if (result.error) throw result.error
  if (result.status !== 0)
    throw new Error(`${cwd} · ${args.join(' ')}\n${result.stdout || ''}${result.stderr || ''}`)
  return result.stdout
}
export function cli(id, ...args) {
  return exec(folder(id), process.execPath, [vessel, ...args])
}
export function delivery({ id, route }) {
  return JSON.parse(cli(id, 'explain', route, '--json')).build.browser
}
