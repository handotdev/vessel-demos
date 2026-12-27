import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import { root, catalog, exec, folder } from './catalog.mjs'
import { sourceFiles } from './source.mjs'
import { flows } from '../test/helpers.mjs'

const read = (path) => readFileSync(path, 'utf8')
const json = (path) => JSON.parse(read(path))
const sorted = (items) => items.toSorted()
const ids = catalog.map((x) => x.id)
const license = read(join(root, 'LICENSE'))
const tsc = join(root, 'node_modules/typescript/bin/tsc')
const dependencies = json(join(root, 'showcase/package.json')).dependencies
const examples = readdirSync(join(root, 'examples'), { withFileTypes: true })
assert.deepEqual(
  sorted(examples.filter((entry) => entry.isDirectory()).map((entry) => entry.name)),
  sorted(ids),
)
assert.deepEqual(sorted(Object.keys(json(join(root, 'guides.json')))), sorted(ids))
assert.deepEqual(
  sorted(readdirSync(join(root, 'test/flows')).filter((f) => f.endsWith('.mjs'))),
  sorted(ids.map((id) => id + '.mjs')),
)

function checkLinks(file) {
  for (const [, link] of read(file).matchAll(/\]\(([^()\s]+)\)/g)) {
    if (link.startsWith('https://') || link.startsWith('#')) continue
    const path = resolve(dirname(file), decodeURIComponent(link.split('#')[0]))
    assert.ok(path.startsWith(root) && existsSync(path), file + ' links to ' + link)
  }
}
function checkManifest(path) {
  const manifest = json(join(path, 'package.json'))
  const lock = json(join(path, 'package-lock.json'))
  assert.equal(manifest.license, 'MIT')
  assert.equal(manifest.private, true)
  for (const section of ['dependencies', 'devDependencies', 'engines']) {
    assert.deepEqual(lock.packages[''][section], manifest[section], path + ' lockfile mismatch')
  }
  for (const [name, node] of Object.entries(lock.packages)) {
    if (!node.resolved || node.link) continue
    assert.equal(new URL(node.resolved).origin, 'https://registry.npmjs.org', name)
    assert.ok(node.integrity, name + ' integrity missing')
  }
  return manifest
}
checkManifest(root)
exec(root, process.execPath, ['tools/docs.mjs', '--check'])
for (const doc of ['README.md', 'CONTRIBUTING.md', 'docs/running.md', 'docs/delivery.md'])
  checkLinks(join(root, doc))
for (const app of catalog) {
  const { id, level, mode, route, live } = app
  const dir = folder(id)
  assert.match(route, /^\/[a-z0-9/-]*$/)
  assert.ok(['Start', 'Build', 'Deep dive'].includes(level))
  assert.ok(['html', 'full', 'islands'].includes(mode))
  assert.equal(typeof live, 'boolean')
  assert.equal(typeof (await flows(id)).task, 'function', id + ' needs a browser exercise')
  for (const key of ['title', 'name', 'category', 'summary', 'task'])
    assert.ok(app[key]?.trim(), id + ' missing ' + key)
  assert.match(app.color, /^#[0-9a-f]{6}$/i)
  const files = sourceFiles(dir)
  for (const required of [
    'README.md',
    'LICENSE',
    'package-lock.json',
    'tsconfig.json',
    'public/favicon.ico',
    '.gitignore',
  ]) {
    assert.ok(files[required], id + ' missing ' + required)
  }
  for (const [file, content] of Object.entries(files)) {
    if (!file.endsWith('.tsx') && !file.endsWith('.ts')) continue
    const source = content.toString()
    for (const [, specifier] of source.matchAll(/\b(?:from|import)\s*['"](\.[^'"]+)['"]/g)) {
      const target = resolve(dir, dirname(file), specifier)
      assert.ok(target.startsWith(dir + sep), id + '/' + file + ' imports outside the example')
    }
  }
  checkLinks(join(dir, 'README.md'))
  assert.equal(files.LICENSE.toString(), license)
  const manifest = checkManifest(dir)
  assert.equal(manifest.name, '@vessel-demos/' + id)
  assert.equal(!!manifest.scripts.export, live, id + ' export availability')
  for (const [dep, version] of Object.entries(dependencies))
    assert.equal(manifest.dependencies[dep], version, id + ' ' + dep)
  const config = json(join(dir, 'vessel.config.json'))
  assert.ok(config.maxInitialJsBytes !== undefined, id + ' needs a JS budget')
  if (mode === 'html') assert.equal(config.maxInitialJsBytes, 0)
  for (const suffix of ['.jpg', '-mobile.jpg']) {
    const shot = join(root, 'docs/previews', id + suffix)
    assert.ok(readFileSync(shot).length > 5000, 'Missing preview ' + id)
  }
  exec(dir, process.execPath, [tsc, '--noEmit'])
  console.log('PASS', id)
}
exec(join(root, 'showcase'), process.execPath, [tsc, '--noEmit'])
console.log('PASS gallery, package manifests, guides and local links')
