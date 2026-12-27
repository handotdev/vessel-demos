import assert from 'node:assert/strict'
import { button, exact } from '../helpers.mjs'
export async function ready({ page }) {
  await page.locator('button:enabled').first().waitFor()
}
export async function task({ page }) {
  await button(page, 'Make one more cake').click()
  await exact(page, '12 servings').waitFor()
  assert.deepEqual(await page.locator('li strong').allTextContents(), [
    '4',
    '240g',
    '300g',
    '4',
    '300g',
  ])
  await button(page, 'Reset').click()
  await exact(page, '6 servings').waitFor()
}
export async function native({ page }) {
  await exact(page, '6 servings').waitFor()
  assert.equal(await page.locator('ol li').count(), 4)
  assert.equal(await page.locator('button:enabled').count(), 0)
}
