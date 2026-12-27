import { button, exact } from '../helpers.mjs'
import assert from 'node:assert/strict'
export function statement(n = 1000) {
  return (
    'ref,date,vendor,amount\n' +
    Array.from(
      { length: n },
      (_, i) => 'TX-' + i + ',2026-09-14,"Studio, group ' + (i % 30) + '",10.25',
    ).join('\n') +
    '\nTX-0,2026-09-14,Repeat,10.25\nTX-Z,2026-09-31,Calendar,5.00'
  )
}
async function upload(page, text, name = 'studio.csv') {
  await page
    .getByLabel('Choose a CSV')
    .setInputFiles({ name, mimeType: 'text/csv', buffer: Buffer.from(text) })
}
export async function ready({ page }) {
  await page.locator('input[type="file"]:enabled').waitFor()
}
export async function task({ page }) {
  await upload(page, statement())
  await button(page, 'Import 1000 ready rows').waitFor()
  assert.equal(await page.getByTestId('total').innerText(), '$10,250.00')
}
export async function more({ page }) {
  await button(page, 'Flagged').click()
  await exact(page, 'Duplicate').waitFor()
  await exact(page, 'Invalid date').waitFor()
  assert.equal(await page.locator('tbody tr').count(), 2)
  await button(page, 'Import 1000 ready rows').click()
  await exact(page, 'Imported · 1000 rows').waitFor()
  await button(page, 'Next').click()
  await exact(page, 'TX-12').waitFor()
  await upload(page, statement(), 'repeated.csv')
  await exact(page, 'repeated.csv').waitFor()
  assert.equal(await button(page, 'Import 0 ready rows').isDisabled(), true)
  await upload(page, 'wrong,format\n1,bad')
  await page.getByRole('alert').waitFor()
  await button(page, 'Load sample').click()
  assert.equal(await page.getByTestId('total').innerText(), '$334.15')
}
