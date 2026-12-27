import assert from 'node:assert/strict'
import { button, status } from '../helpers.mjs'
export async function task({ page }) {
  await page.getByRole('searchbox').fill('engineer')
  await page.getByLabel('Location').selectOption('Remote')
  await page.getByLabel('Sort by').selectOption('pay')
  await button(page, 'Search jobs').click()
  await page.waitForURL(/q=engineer.*Remote.*pay/)
  const names = await page.locator('.posting h2').allTextContents()
  assert.equal(names.length, 12)
  assert.ok(names.every((n) => n.toLowerCase().includes('engineer')))
}
export async function more({ page }) {
  await page.getByRole('link', { name: 'Next', exact: true }).click()
  await page.waitForURL(/page=2/)
  const link = page.locator('.posting').first()
  const expected = await link.locator('h2').innerText()
  await link.click()
  assert.equal(await page.locator('h1').innerText(), expected)
  await page.getByText(/Back to results/).click()
  await page.waitForURL(/page=2/)
  await page.getByRole('searchbox').fill('missing-xyz')
  await button(page, 'Search jobs').click()
  await page.getByText('No openings found').waitFor()
}
export const native = task
export async function probe({ url }) {
  async function query(path, headers) {
    const body = await status(await fetch(url + path, { headers }), 200)
    const token = body.match(/data-batch="([^"]+)"/)?.[1]
    assert.ok(token)
    return token
  }
  const q = '/?q=writer'
  const first = await query(q)
  assert.equal(await query(q), first)
  assert.notEqual(await query('/?q=product'), first)
  for (const headers of [
    { Cookie: 'view=grid' },
    { Authorization: 'Demo test' },
    { 'Cache-Control': 'no-cache' },
    { 'X-View': 'test' },
  ])
    assert.notEqual(await query(q, headers), first)
  assert.equal(await query(q), first)
  await status(await fetch(url + '/roles/0'), 404)
  return {
    sameUrlHit: true,
    separateQueries: true,
    bypass: ['cookie', 'authorization', 'no-cache', 'custom'],
  }
}
