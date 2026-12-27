import assert from 'node:assert/strict'
import { button, newSession, status, api, exact } from '../helpers.mjs'
const search = (p) => p.getByRole('searchbox')
const move = (p) => p.getByLabel('Move TR-1001', { exact: true })
export async function ready({ page }) {
  await page.locator('main[data-ready=true]').waitFor()
}
export async function task({ page }) {
  assert.ok((await page.locator('article.ticket').count()) < 70)
  await search(page).fill('tr-1001')
  await page.locator('article.ticket').first().waitFor()
  const target = (await move(page).inputValue()) === 'Done' ? 'Backlog' : 'Done'
  await move(page).selectOption(target)
  await page.getByRole('status').filter({ hasText: 'Saved TR-1001' }).waitFor()
  assert.equal(await move(page).inputValue(), target)
}
export async function more({ page, browser, url }) {
  await page.reload()
  await ready({ page })
  assert.equal(await move(page).inputValue(), 'Done')
  const other = await newSession(browser, url)
  try {
    await other.page.goto('/')
    await ready(other)
    await other.page.getByRole('button', { name: /^Edit TR-1001 / }).click()
    await page.getByRole('button', { name: /^Edit TR-1001 / }).click()
    await page.getByLabel('Issue title').fill('Check the keyboard shortcuts')
    await button(page, 'Save changes').click()
    await page.getByRole('status').filter({ hasText: 'Saved TR-1001' }).waitFor()
    await other.page.getByLabel('Issue title').fill('This stale edit must fail')
    await button(other.page, 'Save changes').click()
    await other.page.getByRole('alert').filter({ hasText: 'Someone edited' }).waitFor()
    await exact(other.page, 'Check the keyboard shortcuts').waitFor()
    other.assertClean()
  } finally {
    await other.close()
  }
  await page.locator('.ticket[data-id="1001"]').dragTo(page.locator('.c1 h2'))
  await page.locator('.c1 .ticket[data-id="1001"]').waitFor()
  await button(page, '+ New issue').click()
  await page.getByLabel('Issue title').fill('Review final export')
  await button(page, 'Create issue').click()
  await button(page, '+ New issue').waitFor()
  await exact(page, 'Review final export').waitFor()
  await page.reload()
  await ready({ page })
  await exact(page, 'Review final export').waitFor()
  const lane = page.locator('.c0 .lane')
  await lane.evaluate((el) => (el.scrollTop = el.scrollHeight))
  await page.waitForFunction(
    () => document.querySelector('.c0 .ticket')?.getAttribute('data-id') > 3000,
  )
  await search(page).fill('tr-1001')
  await page.locator('.c1 .ticket[data-id="1001"]').waitFor()
  await page.getByRole('link', { name: 'Prism' }).click()
  await ready({ page })
  assert.equal(await page.getByText('Review final export').count(), 0)
  await page.getByText('Use pages').click()
  await ready({ page })
  await exact(page, '90 of 3000 issues').waitFor()
  await page.getByText('Next', { exact: true }).click()
  await page.waitForURL(/page=2/)
  await search(page).fill('tr-1001')
  await button(page, 'Apply filters').click()
  await exact(page, '1 of 1 issues').waitFor()
  await move(page).selectOption('Done')
  await page.getByRole('status').filter({ hasText: 'Saved TR-1001' }).waitFor()
}
export async function probe({ url }) {
  const path = '/api/issues?team=Prism'
  const { issues, team } = await (await fetch(url + path)).json()
  const patch = (data, headers) => api(url, path, data, { method: 'PATCH', headers })
  const edit = { ...issues[0], team }
  const attempts = await Promise.all([
    patch({ ...edit, title: 'Accepted A' }),
    patch({ ...edit, title: 'Accepted B' }),
  ])
  const responses = attempts.map((r) => r.status).sort()
  assert.deepEqual(responses, [200, 409])
  const conflict = await attempts.find((r) => r.status === 409).json()
  const updated = await attempts.find((r) => r.status === 200).json()
  assert.deepEqual(conflict.current, updated)
  await status(await patch({ ...edit, title: ' ' }), 422)
  await status(await patch(edit, { Origin: 'https://invalid.example' }), 403)
  return { issues: issues.length, simultaneousEdits: responses, staleShowsWinner: true }
}
