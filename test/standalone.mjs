import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { unzipSync } from 'fflate'
import assert from 'node:assert/strict'
import { exec, select, folder } from '../tools/catalog.mjs'
import { archive, sourceFiles } from '../tools/source.mjs'

// Install the actual download outside the workspace so hoisting cannot hide
// missing dependencies. Keep only one install on disk at a time.
const apps = select(process.argv.slice(2))
const npm = process.env.npm_execpath
if (!npm) throw Error('Run with npm run test:standalone')
for (const { id } of apps) {
  const dir = mkdtempSync(join(tmpdir(), 'vessel-standalone-'))
  try {
    const entries = unzipSync(archive(id))
    const expected = sourceFiles(folder(id))
    assert.equal(Object.keys(entries).length, Object.keys(expected).length)
    for (const [name, bytes] of Object.entries(entries)) {
      assert.ok(name.startsWith(id + '/') && !name.split('/').includes('..'))
      assert.deepEqual(Buffer.from(bytes), expected[name.slice(id.length + 1)])
      const path = join(dir, name)
      mkdirSync(dirname(path), { recursive: true })
      writeFileSync(path, bytes, { flag: 'wx' })
    }
    const cwd = join(dir, id)
    const run = (...args) => exec(cwd, process.execPath, [npm, ...args], { timeout: 180000 })
    run('ci', '--ignore-scripts', '--no-fund', '--no-audit', '--prefer-offline')
    run('run', 'check')
    run('run', 'build')
    console.log('PASS', id, Object.keys(entries).length + ' files')
  } catch (error) {
    console.error('FAIL', id, error.message)
    process.exitCode = 1
  } finally {
    rmSync(dir, { force: true, recursive: true })
  }
}
