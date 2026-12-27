import assert from 'node:assert/strict'
import { heading, status } from '../helpers.mjs'
export async function task({ page }) {
  await page.locator('summary').click()
  await page.locator('details[open] p').waitFor()
}
export async function more({ page }) {
  await page.locator('footer a').last().click()
  await heading(page, 'Replay a take').waitFor()
  await page.getByRole('link', { name: 'Relay', exact: true }).click()
  await heading(page, 'Recording with Relay').waitFor()
}
export const native = task
export async function probe({ url }) {
  const feed = await status(await fetch(url + '/feed.xml'), 200)
  assert.equal(feed.match(/<item>/g)?.length, 6)
  await status(await fetch(url + '/guide/nowhere'), 404)
  return { feedItems: 6, missing: 404 }
}
