import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, resolve, sep } from 'node:path'
import { root } from './catalog.mjs'
import { base, origin } from '../showcase/lib/site.ts'

export { base, origin }
export const site = join(root, '.site')
const types = {
  '.ico': 'image/x-icon',
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.zip': 'application/zip',
}

// Serve exactly the same project subpath as GitHub Pages during local checks.
export async function preview(port = 0) {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost')
      const path = decodeURIComponent(url.pathname)
      if (path === '/' || path === base.slice(0, -1))
        return res.writeHead(302, { location: base }).end()
      if (!path.startsWith(base)) throw Error('Wrong base')
      let file = resolve(site, path.slice(base.length))
      if (file !== site && !file.startsWith(site + sep)) throw Error('Outside site')
      if ((await stat(file)).isDirectory()) {
        if (!url.pathname.endsWith('/'))
          return res.writeHead(301, { location: url.pathname + '/' + url.search }).end()
        file = join(file, 'index.html')
      }
      const bytes = await readFile(file)
      res.writeHead(200, {
        'Content-Type': types[extname(file)] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      })
      res.end(bytes)
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Page missing')
    }
  })
  await new Promise((resolve, reject) =>
    server.once('error', reject).listen(port, '127.0.0.1', resolve),
  )
  return {
    url: 'http://127.0.0.1:' + server.address().port + base,
    close: () => new Promise((resolve) => server.close(resolve)),
  }
}
