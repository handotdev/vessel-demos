import { button, exact, status } from '../helpers.mjs'
import assert from 'node:assert/strict'
export async function ready({ page }) {
  await page.locator('main[data-ready=true]').waitFor()
}
export async function task({ page }) {
  await button(page, 'Restock Black beans').click()
  await page.getByTestId('count-Black beans').filter({ hasText: '2' }).waitFor()
}
export async function more({ page, context }) {
  await page.getByText(/Offline copy ready/).waitFor({ timeout: 9500 })
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await context.setOffline(true)
  try {
    await exact(page, 'Offline').waitFor()
    const response = await page.reload()
    assert.equal(response.fromServiceWorker(), true)
    await ready({ page })
    await exact(page, 'Offline').waitFor()
    assert.equal(await page.getByTestId('count-Black beans').innerText(), '2')
    await page.getByLabel('Name', { exact: true }).fill('Millet')
    await button(page, 'Add item').click()
    await exact(page, 'Millet').waitFor()
    await page.reload()
    await ready({ page })
    await button(page, 'Shopping list (3)').click()
    await exact(page, 'Millet').waitFor()
    assert.equal(await page.getByText('Chickpeas').count(), 0)
  } finally {
    await context.setOffline(false)
  }
  await exact(page, 'Online').waitFor()
  await button(page, 'Delete Millet').click()
  await exact(page, 'Millet').waitFor({ state: 'detached' })
}
export async function probe({ url }) {
  const res = await fetch(url + '/', { redirect: 'manual' })
  assert.ok([301, 302, 307, 308].includes(res.status))
  assert.equal(new URL(res.headers.get('location'), url).pathname, '/stock')
  await res.text()
  await status(await fetch(url + '/larder-worker.js'), 200)
  return { offlineReloads: 2, offlineWrite: true }
}
