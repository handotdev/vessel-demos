import assert from 'node:assert/strict'
import { button, heading, exact, newSession, api, status } from '../helpers.mjs'
const area = (p) => p.getByLabel('Markdown source')
const saved = (p) => p.getByRole('status').filter({ hasText: 'Saved · v' }).waitFor()
export async function ready({ page }) {
  await page.locator('[data-ready=true]').waitFor()
}
export async function task({ page, size }) {
  await area(page).fill('# A new entry ' + size + '\n\nA **quiet** walk.')
  await heading(page, 'A new entry ' + size).waitFor()
  await exact(page, 'quiet').waitFor()
  await saved(page)
}
export async function more({ page, browser, url }) {
  await page.reload()
  await ready({ page })
  await heading(page, 'A new entry desktop').waitFor()
  const b = await newSession(browser, url)
  try {
    await b.page.goto('/')
    await ready(b)
    await area(page).fill('# Version A')
    await button(page, 'Save now').click()
    await saved(page)
    await area(b.page).fill('# Version B')
    await b.page.getByRole('alert').filter({ hasText: 'newer version' }).waitFor()
    assert.equal(await area(b.page).inputValue(), '# Version B')
    await button(b.page, 'Keep my version').click()
    await saved(b.page)
    await area(page).fill('# Version C')
    await button(page, 'Use saved version').click()
    assert.equal(await area(page).inputValue(), '# Version B')
    await button(page, 'Preview').click()
    await heading(page, 'Version B').waitFor()
    b.assertClean()
  } finally {
    await b.close()
  }
}
export async function probe({ url }) {
  const path = '/api/document'
  const before = await (await fetch(url + path)).json()
  const put = (body) => api(url, path, { body, version: before.version }, { method: 'PUT' })
  await status(await put('a'.repeat(50001)), 422)
  await status(await put('Saved'), 200)
  const rejected = JSON.parse(await status(await put('Overwritten'), 409))
  assert.equal(rejected.current.body, 'Saved')
  return { rejectedStaleWrite: true, twoBrowserRecovery: true }
}
