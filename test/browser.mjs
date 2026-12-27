import assert from 'node:assert/strict'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { cli, select, delivery, root } from '../tools/catalog.mjs'
import { newSession, openApp, flows, screenCheck, viewports } from './helpers.mjs'
import { usingServer } from './server.mjs'
import { launch, accessibility } from './engine.mjs'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    browser: { type: 'string', default: 'chromium' },
    node: { type: 'boolean' },
    built: { type: 'boolean' },
    screenshots: { type: 'boolean' },
  },
})
const apps = select(positionals)
const engine = values.node ? 'node' : 'blood'
const browser = await launch(values.browser)
console.log(`${values.browser} ${browser.version()} · ${engine} · ${apps.length} examples`)
async function exercise(app) {
  const { id } = app
  if (!values.built) cli(id, 'build')
  const info = delivery(app)
  assert.equal(info.mode, app.mode, `${id} changed delivery mode to ${info.mode}`)
  if (app.mode === 'html') assert.equal(info.wireBytesWithGzip, 0)
  const flow = await flows(id)
  for (const [size, viewport] of Object.entries(viewports)) {
    await usingServer(id, engine, async ({ url }) => {
      const s = await newSession(browser, url, { viewport })
      const { page } = s
      try {
        await openApp(s, app, flow)
        assert.ok((await page.title()).trim(), 'Page title is missing')
        await screenCheck(page)
        if (values.screenshots)
          await page.screenshot({
            path: join(root, 'docs/previews', id + (size === 'desktop' ? '' : '-mobile') + '.jpg'),
            type: 'jpeg',
            quality: 85,
            animations: 'disabled',
          })
        await accessibility(page)
        await flow.task({ ...s, size, app, browser })
        await screenCheck(page)
        if (flow.more && size === 'desktop') await flow.more({ ...s, size, app, browser })
        s.assertClean()
      } finally {
        await s.close()
      }
    })
  }
  if (flow.native || flow.probe)
    await usingServer(id, engine, async ({ url }) => {
      if (flow.native) {
        const s = await newSession(browser, url, { javaScriptEnabled: false })
        try {
          await openApp(s, app, { noScript: true })
          await flow.native({ ...s, browser, app })
          s.assertClean()
        } finally {
          await s.close()
        }
      }
      if (flow.probe) await flow.probe({ url, app, browser })
    })
  console.log('PASS', id, info.mode, info.wireBytesWithGzip + ' B')
}
try {
  for (const app of apps) {
    try {
      await exercise(app)
    } catch (err) {
      console.error('FAIL', app.id, err)
      process.exitCode = 1
    }
  }
} finally {
  await browser.close()
}
