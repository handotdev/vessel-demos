import assert from 'node:assert/strict'
import { heading } from '../helpers.mjs'
export async function task({ page }) {
  await page.getByRole('link', { name: /Blue hour/ }).click()
  await heading(page, 'Blue hour').waitFor()
  await page.getByRole('link', { name: /Next print/ }).click()
  await heading(page, 'Rain line').waitFor()
  await page.getByRole('link', { name: 'All prints' }).click()
  assert.equal(await page.locator('main a').count(), 6)
}
export const native = task
export async function probe({ url }) {
  assert.equal((await fetch(url + '/prints/missing')).status, 404)
}
