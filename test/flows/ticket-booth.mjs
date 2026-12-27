import { button, exact } from '../helpers.mjs'
import assert from 'node:assert/strict'
export async function ready({ page }) {
  await page.locator('button.print:enabled').waitFor()
}
export async function task({ page }) {
  await button(page, 'Add a ticket').click()
  await exact(page, '$42').waitFor()
  await exact(page, '3 tickets').waitFor()
}
export async function more({ page }) {
  const add = button(page, 'Add a ticket'),
    remove = button(page, 'Remove a ticket')
  for (let n = 0; n < 3; n++) await add.click()
  assert(await add.isDisabled())
  for (let n = 0; n < 5; n++) await remove.click()
  await exact(page, '1 ticket').waitFor()
  assert(await remove.isDisabled())
  await page.evaluate(() => {
    window.print = () => {
      document.body.dataset.printed = 'yes'
    }
  })
  await button(page, 'Print sample pass').click()
  await page.locator('[data-printed=yes]').waitFor()
}
