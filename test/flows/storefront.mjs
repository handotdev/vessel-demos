import assert from 'node:assert/strict'
import { api, button, status, heading, exact } from '../helpers.mjs'
export async function ready({ page }) {
  await page.locator('.wrap[data-ready=true]').waitFor()
}
export async function task({ page }) {
  await button(page, 'Cups').click()
  assert.equal(await page.locator('.shelf article').count(), 2)
  await button(page, 'Add Cove mug').click()
  await exact(page, 'Bag (1)').waitFor()
}
export async function more({ page }) {
  await page.evaluate(() => (window.testNavigation = 1))
  await page.getByRole('link', { name: /Cove mug/ }).click()
  await heading(page, 'Cove mug').waitFor()
  await button(page, 'Add to bag').click()
  await exact(page, 'Bag (2)').click()
  await page.getByTestId('total').filter({ hasText: '$76.00' }).waitFor()
  assert.equal(await page.evaluate(() => window.testNavigation), 1)
  await page.reload()
  await ready({ page })
  await button(page, 'Add one Cove mug').click()
  assert.equal(await page.getByTestId('total').innerText(), '$102.00')
  await exact(page, 'Free').waitFor()
  await button(page, 'Place demo order').click()
  await heading(page, 'Demo order complete').waitFor()
  await page.reload()
  await exact(page, 'Your bag is empty.').waitFor()
}
export async function probe({ url }) {
  const path = '/api/order'
  const receipt = JSON.parse(
    await status(await api(url, path, { items: { cove: 1 }, total: 1 }), 201),
  )
  assert.equal(receipt.total, 4200)
  for (const items of [{}, { cove: -1 }, { cove: 10 }, { missing: 3 }, { dune: 0.3 }])
    await status(await api(url, path, { items }), 422)
  await status(await fetch(url + '/pieces/missing'), 404)
  return { recalculatedTotal: receipt.total, invalidOrders: 5 }
}
