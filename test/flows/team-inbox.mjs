import assert from 'node:assert/strict'
import { button, form, status, exact, heading } from '../helpers.mjs'
async function switchTo(page, account, inbox) {
  await page.getByLabel('Demo account').selectOption(account)
  await button(page, 'Switch').click()
  await heading(page, inbox + ' inbox').waitFor()
}
export async function task({ page, size }) {
  const reply = 'We have a Friday slot. ' + size
  const before = await page.locator('.response').count()
  await page.getByLabel('Reply', { exact: true }).fill(reply)
  await button(page, 'Save reply').click()
  await page.locator('.response').nth(before).filter({ hasText: reply }).waitFor()
  assert.equal(await page.getByLabel('Reply', { exact: true }).inputValue(), '')
}
export async function more({ page }) {
  await page.getByRole('searchbox').fill('Leo')
  await page.getByText('A missing care card', { exact: true }).click()
  await heading(page, 'A missing care card').waitFor()
  assert.equal(await page.getByRole('searchbox').inputValue(), 'Leo')
  await switchTo(page, 'lin', 'South')
  await heading(page, 'Workshop guest list').waitFor()
  assert.equal(await page.getByText('Amal Noor').count(), 0)
  await switchTo(page, 'pax', 'North')
  await page.getByText(/Read-only access/).waitFor()
  assert.equal(await button(page, 'Save reply').count(), 0)
}
export async function native({ page }) {
  await switchTo(page, 'lin', 'South')
  await task({ page, size: 'native' })
}
export async function probe({ url }) {
  async function identity(account, previous) {
    const response = await form(url, { intent: 'switch', account }, previous)
    await status(response, 303)
    const raw = response.headers.get('set-cookie')
    assert.match(raw, /HttpOnly/i)
    return { Cookie: raw.split(';')[0] }
  }
  const north = await identity('mara')
  const south = await identity('lin')
  const readOnly = await identity('pax')
  const reply = { ticket: 101, note: 'Probe note' }
  await status(await form(url, reply, south), 404)
  await status(await form(url, reply, readOnly), 403)
  await status(await form(url, { ...reply, note: ' ' }, north), 422)
  await status(await fetch(url + '/?ticket=101', { headers: south }), 404)
  const n = await fetch(url, { headers: north })
  assert.match(n.headers.get('cache-control') ?? '', /private|no-store/)
  assert.doesNotMatch(await n.text(), /Workshop guest list/)
  const s = await fetch(url, { headers: south })
  assert.doesNotMatch(await s.text(), /Amal Noor|Friday slot\. desktop/)
  await identity('lin', north)
  await status(await form(url, reply, north), 403)
  return { otherTeamRead: 404, otherTeamWrite: 404, viewerWrite: 403, revokedWrite: 403 }
}
