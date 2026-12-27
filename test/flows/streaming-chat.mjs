import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'
import { button, exact, api, status } from '../helpers.mjs'
export async function task({ page }) {
  await button(page, 'Coffee by the canal').click()
  await page.locator('.prose').filter({ hasText: 'Start at' }).waitFor()
}
export async function more({ page }) {
  assert.equal(await page.locator('.turn').getAttribute('data-state'), 'streaming')
  await button(page, 'Stop').click()
  await exact(page, 'Stopped').waitFor()
  assert.doesNotMatch(await page.locator('.prose').innerText(), /cardamom bun/)
  await button(page, 'Retry').click()
  await exact(page, 'Complete').waitFor()
  assert.match(await page.locator('.prose').innerText(), /café.*cardamom bun/)
  await page.getByLabel('Message Scout').fill('Where can I walk?')
  await button(page, 'Send').click()
  await exact(page, 'Complete').waitFor()
  assert.equal(await page.locator('.turn').count(), 2)
  await button(page, 'New chat').click()
  await button(page, 'Coffee by the canal').waitFor()
}
export async function probe({ url }) {
  const path = '/api/chat'
  await status(await api(url, path, { prompt: ' ' }), 422)
  const res = await api(url, path, { prompt: 'coffee' })
  const reader = res.body.getReader()
  const first = await reader.read()
  assert.ok(first.value?.length)
  const prefix = new TextDecoder().decode(first.value)
  assert.match(prefix, /Start at/)
  assert.doesNotMatch(prefix, /cardamom/)
  await reader.cancel()
  for (let i = 0; i < 30; i++) {
    const stats = await (await fetch(url + path)).json()
    if (!stats.active && stats.cancelled > 0) return { ...stats, sawPartialResponse: true }
    await delay(80)
  }
  throw Error('Cancelled stream did not release in time')
}
