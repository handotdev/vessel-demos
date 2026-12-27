import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'
import { api, status, newSession, exact } from '../helpers.mjs'
const total = async (page) => parseInt(await page.getByTestId('total').textContent(), 10)
export async function ready({ page }) {
  await exact(page, 'Live').waitFor({ timeout: 4500 })
}
export async function task({ page }) {
  const before = await total(page)
  await page.locator('.choice1').click()
  await page.locator('.choice1[aria-pressed=true]').waitFor()
  assert.equal(await total(page), before + 1)
}
export async function more({ page, browser, url }) {
  const other = await newSession(browser, url)
  const before = await total(page)
  try {
    await other.page.goto('/')
    await ready(other)
    await other.page.locator('.choice2').click()
    await exact(page, before + 1 + ' votes').waitFor({ timeout: 1800 })
    await page.locator('.choice0').click()
    await page.locator('.choice0[aria-pressed=true]').waitFor()
    await other.page
      .locator('.choice0 small')
      .filter({ hasText: '12 votes' })
      .waitFor({ timeout: 1800 })
    assert.equal(await total(other.page), before + 1)
    await other.page.reload()
    await ready(other)
    await other.page.locator('.choice2[aria-pressed=true]').waitFor()
    // Let the first browser leave its bounded stream. A new vote made during
    // that gap must arrive in the next snapshot, even if the event was missed.
    await page.waitForEvent('requestfinished', {
      predicate: (r) => r.url().endsWith('/api/poll?live=1'),
      timeout: 10000,
    })
    await other.page.locator('.choice0').click()
    await page.locator('.choice0 small').filter({ hasText: '13 votes' }).waitFor({ timeout: 3500 })
    other.assertClean()
  } finally {
    await other.close()
  }
  await page.goto('about:blank')
  for (let i = 0; i < 20; i++) {
    const state = await (await fetch(url + '/api/poll')).json()
    if (state.subscribers === 0) return
    await delay(100)
  }
  throw Error('EventSource subscriptions still active two seconds after clients left')
}
export async function probe({ url }) {
  const path = '/api/poll'
  await status(await api(url, path, { choice: 'print' }), 401)
  const visit = await fetch(url)
  await visit.text()
  const Cookie = visit.headers.get('set-cookie').split(';')[0]
  const cast = async (choice, code) =>
    JSON.parse(await status(await api(url, path, { choice }, { headers: { Cookie } }), code))
  await cast('bad', 422)
  const one = await cast('book', 200)
  const two = await cast('book', 200)
  assert.deepEqual(one, two)
  const changed = await cast('print', 200)
  assert.equal(changed.total, one.total)
  return {
    otherBrowserUpdated: true,
    reconnectSnapshot: true,
    repeatedVoteCountedOnce: true,
    remainingStreams: 0,
  }
}
