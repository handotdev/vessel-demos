import assert from 'node:assert/strict'
export const viewports = {
  desktop: { width: 1440, height: 960 },
  phone: { width: 390, height: 844 },
}
export function flows(id) {
  return import('./flows/' + id + '.mjs')
}
export async function newSession(browser, url, options = {}) {
  const context = await browser.newContext({
    baseURL: url,
    locale: 'en-US',
    timezoneId: 'UTC',
    viewport: viewports.desktop,
    ...options,
  })
  context.setDefaultTimeout(6500)
  context.setDefaultNavigationTimeout(14000)
  const issues = []
  context.on('page', (p) => {
    p.on('pageerror', (error) => issues.push(error.message))
    p.on('response', (response) => {
      if (response.status() >= 500) issues.push(response.status() + ' ' + response.url())
    })
    p.on('request', (req) => {
      const u = new URL(req.url())
      if (['http:', 'https:'].includes(u.protocol) && u.origin !== url)
        issues.push('External request ' + u.host)
    })
  })
  const page = await context.newPage()
  return {
    url,
    page,
    context,
    close: () => context.close(),
    assertClean: () => assert.deepEqual(issues, []),
  }
}
export async function openApp({ page }, app, flow) {
  const response = await page.goto(app.route, { waitUntil: 'load' })
  assert.equal(response?.status(), 200, app.id + ' response')
  await page.locator('h1').first().waitFor()
  if (flow.ready) await flow.ready({ page })
  if (!flow.noScript) await paint(page)
}
export async function paint(page) {
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))),
      ),
  )
}
export async function screenCheck(page) {
  const state = await page.evaluate(() => ({
    failedAssets: performance
      .getEntriesByType('resource')
      .filter((r) => r.responseStatus >= 400 && r.initiatorType !== 'fetch')
      .map((r) => new URL(r.name).pathname),
    width: document.documentElement.scrollWidth,
    viewport: innerWidth,
    broken: [...document.images]
      .filter((img) => img.complete && !img.naturalWidth)
      .map((img) => img.getAttribute('src')),
  }))
  assert.ok(
    state.width <= state.viewport + 1,
    'Horizontal overflow ' + state.width + ' > ' + state.viewport,
  )
  assert.deepEqual(state.broken, [])
  assert.deepEqual(state.failedAssets, [])
}
export async function api(url, path, body, options = {}) {
  return fetch(url + path, {
    method: body === undefined ? 'GET' : 'POST',
    signal: AbortSignal.timeout(8000),
    ...options,
    headers: { Origin: url, 'Content-Type': 'application/json', ...options.headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}
export async function form(url, body, headers = {}, path = '/') {
  return fetch(url + path, {
    method: 'POST',
    redirect: 'manual',
    headers: { Origin: url, ...headers },
    body: new URLSearchParams(body),
    signal: AbortSignal.timeout(8000),
  })
}
export async function status(response, expected) {
  const text = await response.text()
  assert.equal(response.status, expected, text.slice(0, 250))
  return text
}
export const button = (page, name) => page.getByRole('button', { name, exact: true })
export const heading = (page, name) => page.getByRole('heading', { name, exact: true })
export const exact = (page, text) => page.getByText(text, { exact: true })
