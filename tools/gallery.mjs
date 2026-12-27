import { join, dirname, extname } from 'node:path'
import { mkdirSync, readFileSync, writeFileSync, cpSync, readdirSync, rmSync } from 'node:fs'
import { parseArgs } from 'node:util'
import assert from 'node:assert/strict'
import { base, origin, preview, site } from './static.mjs'
import { catalog, cli, delivery, folder, root, vessel, exec } from './catalog.mjs'
import { archive } from './source.mjs'

const { values } = parseArgs({
  options: { build: { type: 'boolean' }, reuse: { type: 'boolean' }, port: { type: 'string' } },
})
const showcase = join(root, 'showcase')

// Vessel exports each site at /. Rebase HTML attributes and the public module
// URLs in the hydration snapshot. Leave the source apps and JS bundles alone.
function publish(from, prefix) {
  const dest = join(site, prefix)
  const mount = base + prefix
  for (const file of readdirSync(from, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue
    const path = join(file.parentPath, file.name)
    const target = join(dest, path.slice(from.length))
    mkdirSync(dirname(target), { recursive: true })
    const ext = extname(path)
    if (ext === '.html') {
      const contents = readFileSync(path, 'utf8')
        .replace(/\b(href|src)="\/(?!\/)([^"]*)"/g, (_all, attr, url) => {
          const slash =
            attr === 'href' && url && !url.includes('.') && !url.endsWith('/') && !/[?#]/.test(url)
              ? '/'
              : ''
          return attr + '="' + mount + url + slash + '"'
        })
        // Vessel sets media to "all" on hydration. Setting it up front prevents
        // WebKit from detaching and fetching the same stylesheet again.
        .replaceAll(
          '<link rel="stylesheet" data-bless-css href=',
          '<link rel="stylesheet" data-bless-css media="all" href=',
        )
        .replaceAll('"/_bless/', '"' + mount + '_bless/')
        .replace('</head>', `<link rel="icon" href="${mount}favicon.ico"></head>`)
      writeFileSync(target, contents)
    } else if (!prefix && ext === '.css') {
      // Font paths refer to the showcase's public directory during local development.
      const css = readFileSync(path, 'utf8').replace(
        /url\((["']?)\/type\//g,
        'url($1' + mount + 'type/',
      )
      writeFileSync(target, css)
    } else if (ext === '.xml') {
      writeFileSync(
        target,
        readFileSync(path, 'utf8').replaceAll('https://relay.example', origin + mount.slice(0, -1)),
      )
    } else cpSync(path, target)
  }
}

const bytes = {}
for (const app of catalog) {
  const { id, live } = app
  if (!values.reuse) cli(id, live ? 'export' : 'build')
  const info = delivery(app)
  assert.equal(info.mode, app.mode, id + ' changed delivery mode')
  bytes[id] = info.wireBytesWithGzip
  console.log('✓', id, app.mode, bytes[id] + ' B')
}
const data = join(showcase, '.data')
mkdirSync(data, { recursive: true })
writeFileSync(join(data, 'bytes.json'), JSON.stringify(bytes))
exec(showcase, process.execPath, [vessel, 'export'])

rmSync(site, { force: true, recursive: true })
mkdirSync(join(site, 'download'), { recursive: true })
writeFileSync(join(site, '.nojekyll'), '')
publish(join(showcase, 'dist'), '')
cpSync(join(root, 'docs/gallery.jpg'), join(site, 'gallery.jpg'))
cpSync(join(root, 'docs/previews'), join(site, 'previews'), { recursive: true })
for (const app of catalog) {
  if (app.live) publish(join(folder(app.id), 'dist'), 'play/' + app.id + '/')
  writeFileSync(join(site, 'download', app.id + '.zip'), archive(app.id))
}
writeFileSync(
  join(site, 'examples.json'),
  JSON.stringify(
    catalog.map((app) => ({
      ...app,
      initialJsGzipBytes: bytes[app.id],
      guide: origin + base + 'examples/' + app.id + '/',
      demo: app.live
        ? origin + base + 'play/' + app.id + app.route + (app.route === '/' ? '' : '/')
        : null,
      download: origin + base + 'download/' + app.id + '.zip',
    })),
    null,
    2,
  ) + '\n',
)
console.log('Built .site')
if (!values.build) {
  const server = await preview(Number(values.port ?? 0))
  console.log('Local gallery · ' + server.url)
}
