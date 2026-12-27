import {
  mkdirSync,
  lstatSync,
  readFileSync,
  readdirSync,
  realpathSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { zipSync } from 'fflate'
import { folder, root } from './catalog.mjs'

const files = new Set([
  '.gitignore',
  'LICENSE',
  'README.md',
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'vessel.config.json',
])
const directories = new Set(['app', 'lib', 'public'])
const extension = /\.(?:ts|tsx|css|js|mjs|json|svg|ico|vtt|jpg|webp|png|woff2)$/

// Both distribution paths read this allowlist. Never follow symlinks, include
// local databases, or package an arbitrary file from the working directory.
export function sourceFiles(path) {
  const out = {}
  if (lstatSync(path).isSymbolicLink()) throw Error('Expected a real example directory')
  function walk(dir, parts) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const name = entry.name
      if (parts.length === 0 && !files.has(name) && !directories.has(name)) continue
      if (
        name !== '.gitignore' &&
        (name.startsWith('.') || name === 'node_modules' || name === 'dist')
      )
        continue
      if (parts.length && name.startsWith('.')) continue
      const file = join(dir, name),
        key = [...parts, name].join('/')
      if (entry.isSymbolicLink()) throw Error('Refusing a symlink in ' + key)
      if (!/^[A-Za-z0-9._\[\]-]+$/.test(name)) throw Error('Unexpected filename ' + key)
      if (entry.isDirectory()) {
        if (!parts.length && !directories.has(name)) throw Error('Expected a file at ' + key)
        walk(file, [...parts, name])
      } else if (entry.isFile() && (parts.length ? extension.test(name) : files.has(name))) {
        out[key] = readFileSync(file)
      }
    }
  }
  walk(path, [])
  return out
}

export function archive(id) {
  const entries = Object.entries(sourceFiles(folder(id))).map(([file, bytes]) => [
    id + '/' + file,
    bytes,
  ])
  return zipSync(Object.fromEntries(entries), { level: 6, mtime: new Date(2026, 0, 1) })
}

export function copyExample(id, destination) {
  const source = folder(id)
  const target = resolve(destination)
  // Reserve the target with an exclusive mkdir, even for an empty directory.
  const parent = realpathSync(dirname(target))
  const physical = join(parent, relative(dirname(target), target))
  const examples = join(realpathSync(root), 'examples')
  if (physical === examples || physical.startsWith(examples + sep))
    throw Error('Choose a folder outside examples/')
  const contents = sourceFiles(source)
  mkdirSync(target)
  for (const [name, bytes] of Object.entries(contents)) {
    const file = join(target, name)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, bytes, { flag: 'wx' })
  }
}
