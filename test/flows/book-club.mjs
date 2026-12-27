import { button, heading, form, api, status, newSession } from '../helpers.mjs'
import assert from 'node:assert/strict'
const recommendation = { title: 'Garden Walks', author: 'Annie May', note: 'Read outdoors.' }
export async function task({ page }) {
  await page.getByRole('link', { name: /Recommend/ }).click()
  await page.getByLabel('Title').fill(recommendation.title)
  await page.getByLabel('Author').fill(recommendation.author)
  await page.getByLabel('Why read it?').fill(recommendation.note)
  await button(page, 'Add to shelf').click()
  await heading(page, recommendation.title).waitFor()
}
export const native = task
export async function more({ url, browser }) {
  const s = await newSession(browser, url)
  try {
    await s.page.goto('/')
    await heading(s.page, recommendation.title).waitFor()
    await s.page.getByRole('link', { name: /Recommend/ }).click()
    await s.page.getByLabel('Title').fill('  garden walks ')
    await s.page.getByLabel('Author').fill(recommendation.author)
    await s.page.getByLabel('Why read it?').fill('Again.')
    await button(s.page, 'Add to shelf').click()
    await s.page.getByRole('alert').filter({ hasText: 'already' }).waitFor()
    s.assertClean()
  } finally {
    await s.close()
  }
}
export async function probe({ url }) {
  async function batch() {
    const text = await status(await fetch(url), 200)
    const token = text.match(/data-batch="([^"]+)"/)?.[1]
    assert.ok(token)
    return token
  }
  const original = await batch()
  assert.equal(original, await batch())
  await status(await form(url, { ...recommendation, title: 'Home' }, {}, '/recommend'), 303)
  const afterForm = await batch()
  assert.notEqual(original, afterForm)
  await status(await api(url, '/api/books', { ...recommendation, title: 'Home' }), 422)
  assert.equal(afterForm, await batch())
  await status(await api(url, '/api/books', { ...recommendation, title: 'Away' }), 201)
  assert.notEqual(afterForm, await batch())
  await status(
    await api(
      url,
      '/api/books',
      { ...recommendation, title: 'Try' },
      { headers: { Origin: 'https://example.invalid' } },
    ),
    403,
  )
}
