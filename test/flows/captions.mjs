import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { button, status } from '../helpers.mjs'
const sample = readFileSync(
  new URL('../../examples/captions/public/sample.vtt', import.meta.url),
  'utf8',
)
export async function task({ page }) {
  const upload = async (text) => {
    await page
      .locator('input[type=file]')
      .setInputFiles({ name: 'sample.vtt', mimeType: 'text/vtt', buffer: Buffer.from(text) })
    await button(page, 'Check timings').click()
  }
  await upload(sample)
  await page.getByRole('alert').filter({ hasText: 'Cue 2 overlaps' }).waitFor()
  await upload(sample.replace('03.000', '03.500'))
  await page.getByRole('status').filter({ hasText: 'Cues checked: 3' }).waitFor()
  assert.ok(page.url().endsWith('?checked=3'))
}
export const native = task
export async function probe({ url }) {
  const body = new FormData()
  body.set('track', new File([new Uint8Array(65537)], 'large.vtt'))
  await status(await fetch(url, { method: 'POST', headers: { Origin: url }, body }), 422)
  await status(
    await fetch(url, { method: 'POST', headers: { Origin: 'https://example.invalid' }, body }),
    403,
  )
}
