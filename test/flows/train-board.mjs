import assert from 'node:assert/strict'
import { exact } from '../helpers.mjs'
export async function ready({ page }) {
  await exact(page, 'Platforms confirmed').waitFor()
}
export async function task({ page }) {
  await exact(page, '3A').waitFor()
  await page.getByRole('link', { name: /Simulate disruption/ }).click()
  await page.getByRole('link', { name: 'Retry feed' }).waitFor()
  assert.equal(await exact(page, 'Ask staff').count(), 6)
  await page.getByRole('link', { name: 'Retry feed' }).click()
  await ready({ page })
}
export async function probe({ url }) {
  const response = await fetch(url, {
    headers: { 'accept-encoding': 'identity' },
    signal: AbortSignal.timeout(8000),
  })
  assert.equal(response.status, 200)
  const decoder = new TextDecoder()
  let text = '',
    sawShell = false
  for await (const chunk of response.body) {
    text += decoder.decode(chunk, { stream: true })
    if (text.includes('Eastport') && !text.includes('Platforms confirmed')) sawShell = true
  }
  assert.ok(sawShell, 'Expected the schedule before the assignments')
  assert.match(text, /Platforms confirmed/)
}
