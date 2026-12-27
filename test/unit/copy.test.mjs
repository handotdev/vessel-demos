import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { copyExample, sourceFiles } from '../../tools/source.mjs'

function isolated(t) {
  const dir = mkdtempSync(join(tmpdir(), 'vessel-copy-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}
test('copy refuses traversal, existing folders and example destinations', (t) => {
  const dir = isolated(t),
    dest = join(dir, 'booth')
  copyExample('ticket-booth', dest)
  assert.equal(
    JSON.parse(readFileSync(join(dest, 'package.json'), 'utf8')).name,
    '@vessel-demos/ticket-booth',
  )
  assert.throws(() => copyExample('ticket-booth', dest), { code: 'EEXIST' })
  assert.throws(() => copyExample('../', join(dir, 'other')), /Unknown example/)
  assert.throws(() => copyExample('docs', 'examples/duplicate'), /outside examples/)
})
test('exports skip data, local files and hidden directories and reject symlinks', (t) => {
  const dir = isolated(t)
  for (const folder of ['.data', 'app', 'app/.data', 'node_modules', 'public', 'dist'])
    mkdirSync(join(dir, folder))
  for (const file of [
    '.env',
    'app/.env',
    'app/.data/cache.json',
    'app/page.tsx',
    'node_modules/file.js',
    'public/state.db',
    'dist/build.js',
    '.data/demo.sqlite',
  ])
    writeFileSync(join(dir, file), '')
  assert.deepEqual(Object.keys(sourceFiles(dir)), ['app/page.tsx'])
  symlinkSync(join(dir, '.env'), join(dir, 'public', 'link.js'))
  assert.throws(() => sourceFiles(dir), /symlink/)
})
