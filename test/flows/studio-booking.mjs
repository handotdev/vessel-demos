import assert from 'node:assert/strict'
import { button, form, status } from '../helpers.mjs'
export async function task({ page }) {
  await page.getByLabel('Nickname for Throw a bowl').fill('Rowan')
  await button(page, 'Reserve Throw a bowl').click()
  await page.getByRole('status').filter({ hasText: 'Rowan' }).waitFor()
}
export async function more({ page }) {
  await page.reload()
  await button(page, 'Cancel reservation').click()
  await button(page, 'Reserve Throw a bowl').waitFor()
}
export async function native(args) {
  await args.page.goto('/')
  // Use a different class from the small-screen session.
  await args.page.getByLabel('Nickname for Make a small vase').fill('Kit')
  await button(args.page, 'Reserve Make a small vase').click()
  await args.page.getByRole('status').filter({ hasText: 'Kit' }).waitFor()
  await button(args.page, 'Cancel reservation').click()
  await button(args.page, 'Reserve Make a small vase').waitFor()
}
export async function probe({ url }) {
  const slot = 'glaze'
  await status(await form(url, { slot, alias: ' ' }), 422)
  await status(await form(url, { slot, alias: 'June' }, { Origin: 'https://example.invalid' }), 403)
  const responses = await Promise.all(
    Array.from({ length: 12 }, (_, i) => form(url, { slot, alias: 'Member ' + i })),
  )
  const winners = responses.filter((r) => r.status === 303)
  const conflicts = responses.filter((r) => r.status === 422)
  await Promise.all(responses.map((r) => r.text()))
  assert.equal(winners.length, 1)
  assert.equal(conflicts.length, 11)
  const Cookie = winners[0].headers.get('set-cookie').split(';')[0]
  await status(await form(url, { slot, intent: 'cancel' }), 422)
  await status(await form(url, { slot, intent: 'cancel' }, { Cookie }), 303)
  return { contenders: 12, booked: 1, conflicts: 11, wrongOwner: 422, cancelled: 303 }
}
