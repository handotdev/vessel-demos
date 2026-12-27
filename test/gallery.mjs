import assert from 'node:assert/strict'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'
import { parseArgs } from 'node:util'
import { unzipSync } from 'fflate'
import { base, preview, origin, site } from '../tools/static.mjs'
import { catalog, folder, root } from '../tools/catalog.mjs'
import { sourceFiles } from '../tools/source.mjs'
import { launch, accessibility } from './engine.mjs'
import { newSession, screenCheck, button, flows, viewports, paint } from './helpers.mjs'

const { values } = parseArgs({
  options: {
    capture: { type: 'boolean' },
    published: { type: 'boolean' },
    browser: { type: 'string', default: 'chromium' },
  },
})
function staticLinks() {
  let pages = 0
  for (const file of readdirSync(site, { recursive: true, withFileTypes: true })) {
    if (!file.isFile() || !file.name.endsWith('.html')) continue
    const path = join(file.parentPath, file.name)
    const html = readFileSync(path, 'utf8')
    pages++
    const page = new URL(relative(site, path).replaceAll('\\', '/'), origin + base)
    for (const [, href] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
      const target = new URL(href, page)
      if (target.origin !== origin) continue
      assert.ok(target.pathname.startsWith(base), page + ' leaked a root link ' + href)
      const local = join(
        site,
        decodeURIComponent(target.pathname.slice(base.length)),
        target.pathname.endsWith('/') ? 'index.html' : '',
      )
      assert.ok(existsSync(local), page + ' links to missing ' + href)
    }
    assert.ok(!html.includes('"/_bless/'), 'Unprefixed module in ' + page)
    const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1]
    if (image) {
      const url = new URL(image)
      assert.ok(url.href.startsWith(origin + base))
      assert.ok(
        existsSync(join(site, url.pathname.slice(base.length))),
        'Missing card image at ' + image,
      )
    }
    for (const [tag] of html.matchAll(/<link [^>]*data-bless-css[^>]*>/g)) {
      assert.match(tag, /media="all"/, 'Prevent a second stylesheet request on ' + page)
    }
  }
  console.log('PASS local links on', pages, 'pages')
}

async function downloads(url) {
  const response = await fetch(url + 'examples.json')
  assert.equal(response.status, 200)
  const list = await response.json()
  assert.deepEqual(
    list.map((item) => item.id),
    catalog.map((item) => item.id),
  )
  for (const app of list) {
    assert.equal(app.download, origin + base + 'download/' + app.id + '.zip')
    assert.equal(app.guide, origin + base + 'examples/' + app.id + '/')
    assert.ok(Number.isInteger(app.initialJsGzipBytes))
    assert.equal(app.initialJsGzipBytes === 0, app.mode === 'html')
    const zip = await fetch(url + 'download/' + app.id + '.zip')
    assert.equal(zip.status, 200)
    const files = unzipSync(new Uint8Array(await zip.arrayBuffer()))
    const expected = sourceFiles(folder(app.id))
    assert.deepEqual(
      Object.keys(files).sort(),
      Object.keys(expected)
        .map((name) => app.id + '/' + name)
        .sort(),
    )
    for (const [name, bytes] of Object.entries(expected)) {
      assert.ok(
        bytes.equals(files[app.id + '/' + name]),
        'Download mismatch for ' + app.id + '/' + name,
      )
    }
  }
  console.log('PASS catalog and', list.length, 'complete ZIPs')
}

async function visit(browser, url, viewport, work) {
  const session = await newSession(browser, new URL(url).origin, {
    viewport,
    hasTouch: viewport.width <= 700,
  })
  const { page } = session
  const failures = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') failures.push(msg.text().slice(0, 200))
  })
  page.on('response', (res) => {
    if (res.status() >= 400) failures.push(res.status() + ' ' + res.url())
  })
  try {
    if (values.published) {
      page.setDefaultTimeout(15000)
      page.setDefaultNavigationTimeout(30000)
    }
    await work(session)
    session.assertClean()
    assert.deepEqual(failures, [])
  } finally {
    await session.close()
  }
}
async function catalogFlow({ page }, url, size) {
  const cards = page.locator('.card')
  await page.goto(url)
  await page.locator('input:enabled').waitFor()
  await screenCheck(page)
  assert.equal(await cards.count(), catalog.length)
  await page.waitForFunction(() => document.querySelector('canvas.river')?.hasAttribute('width'))
  await page.evaluate(() => document.fonts.ready)
  const fonts = await page.evaluate(() =>
    Array.from(document.fonts, (f) =>
      f.status === 'loaded' ? f.family.replaceAll(/["']/g, '') : null,
    ),
  )
  for (const face of ['Inter', 'Sora', 'Paper Mono']) assert.ok(fonts.includes(face), face)
  const mobile = page.viewportSize().width <= 700
  const menu = page.locator('.menu summary')
  assert.equal(await menu.isVisible(), mobile)
  if (mobile) {
    await menu.click()
    await page.locator('.mobileLinks').getByText('Documentation').waitFor()
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('.mobileLinks').isVisible(), false)
    assert.ok(await menu.evaluate((el) => document.activeElement === el))
    await menu.tap()
    await page.locator('.mobileLinks').getByText('Quick start').tap()
    await page.waitForURL(url + '#start')
    assert.equal(await page.locator('.mobileLinks').isVisible(), false)
    await page.evaluate(() => window.scrollTo(0, 0))
  }
  await accessibility(page)
  await button(page, 'Switch to light mode').click()
  await page.locator('html.light').waitFor()
  await accessibility(page)
  await page.keyboard.press('t')
  await page.locator('html:not(.light)').waitFor()
  await page.keyboard.press('/')
  const search = page.getByRole('searchbox')
  assert.equal(await search.evaluate((el) => el === document.activeElement), true)
  await page.keyboard.type('t')
  assert.equal(await search.inputValue(), 't')
  assert.equal(await page.locator('html.light').count(), 0)
  await search.fill('unknown-app-name')
  await button(page, 'Show every project').click()
  await button(page, 'Live demos only').click()
  assert.equal(await cards.count(), catalog.filter((item) => item.live).length)
  if (mobile) await page.getByRole('combobox', { name: 'Category' }).selectOption('Creative')
  else await button(page, 'Creative').click()
  await page.getByLabel('Difficulty').selectOption('Start')
  await search.fill('print')
  await button(page, 'Switch to light mode').click()
  await page.reload()
  await page.locator('.clear').waitFor()
  await button(page, 'Switch to dark mode').waitFor()
  assert.equal(await cards.count(), 1)
  await page.getByRole('link', { name: /^Print archive/ }).click()
  await button(page, 'Switch to dark mode').waitFor()
  await button(page, 'Phone').click()
  await page.locator('.phone img').evaluate((img) => img.decode())
  await screenCheck(page)
  await accessibility(page)
  await page.getByRole('link', { name: /Compare all/ }).click()
  await button(page, 'Switch to dark mode').click()
  await page.getByRole('combobox').selectOption('name')
  await screenCheck(page)
  assert.equal(await page.locator('tbody tr').count(), catalog.length)
  await accessibility(page)
  await page.locator('tbody tr').first().locator('a').click()
  await page.locator('.pitch').waitFor()
  await page.locator('.switch button:enabled').first().waitFor()
  await paint(page)
  await screenCheck(page)
  console.log('PASS search, filters, preview, comparison and accessibility', size)
}

async function checkApps(browser, url) {
  for (const app of catalog) {
    await visit(browser, url, viewports.phone, async ({ page }) => {
      const response = await page.goto(url + 'examples/' + app.id + '/')
      assert.equal(response.status(), 200)
      assert.equal(await page.locator('h1').textContent(), app.title)
      assert.equal(
        await page.locator('link[rel="canonical"]').getAttribute('href'),
        origin + base + 'examples/' + app.id + '/',
      )
      assert.equal(
        await page.locator('meta[property="og:image"]').getAttribute('content'),
        origin + base + 'previews/' + app.id + '.jpg',
      )
      assert.equal(
        await page.locator('meta[property="og:description"]').getAttribute('content'),
        app.summary,
      )
      await page.locator('.switch button:enabled').first().waitFor()
      assert.equal(await page.locator('.chapter pre').count(), 3)
      assert.equal(await page.locator('.source[href*="#L"]').count(), 3)
      await screenCheck(page)
      assert.ok(
        (await page.locator('.actions a[download]').getAttribute('href')).endsWith(app.id + '.zip'),
      )
      assert.equal(await page.locator('a[href*="/play/"]').count(), Number(app.live))
    })
    if (!app.live) continue
    const flow = await flows(app.id)
    await visit(browser, url, viewports.desktop, async (session) => {
      const { page } = session
      await page.goto(url + 'examples/' + app.id + '/')
      await page.getByRole('link', { name: /Open live/ }).click()
      await page.locator('h1').first().waitFor()
      assert.ok(page.url().startsWith(url + 'play/' + app.id + app.route))
      if (flow.ready) await flow.ready(session)
      await paint(page)
      await screenCheck(page)
      await flow.task({ ...session, app, browser, size: 'desktop' })
      if (flow.more) await flow.more({ ...session, app, browser, size: 'desktop' })
      await screenCheck(page)
      assert.ok(page.url().startsWith(url + 'play/' + app.id + '/'))
    })
    console.log('PASS live', app.id)
  }
  console.log('PASS all example pages')
}
if (!values.published) staticLinks()
const browser = await launch(values.browser)
let server
try {
  if (!values.published) server = await preview()
  const url = server?.url ?? origin + base
  if (values.capture) {
    await visit(browser, url, { width: 1440, height: 880 }, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(url)
      await page.locator('input:enabled').waitFor()
      await page.waitForFunction(() =>
        document.querySelector('canvas.river')?.hasAttribute('width'),
      )
      await page.evaluate(() => document.fonts.ready)
      await Promise.all(
        (await page.locator('.shot img').all())
          .slice(0, 3)
          .map((item) => item.evaluate((img) => img.decode())),
      )
      await page.screenshot({ path: join(root, 'docs/gallery.jpg'), type: 'jpeg', quality: 88 })
    })
  }
  await downloads(url)
  for (const [size, viewport] of Object.entries({
    ...viewports,
    narrow: { width: 320, height: 700 },
  })) {
    await visit(browser, url, viewport, (s) => catalogFlow(s, url, size))
  }
  await checkApps(browser, url)
} finally {
  await browser.close()
  await server?.close()
}
