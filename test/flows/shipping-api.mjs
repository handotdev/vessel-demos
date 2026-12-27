import assert from 'node:assert/strict'
import { api, status, button, exact } from '../helpers.mjs'
const route = '/api/parcels'
export async function task({ page }) {
  const before = await page.locator('.parcel').count()
  await page.getByLabel('Label', { exact: true }).fill('Photo proofs')
  await button(page, 'Create parcel').click()
  await exact(page, 'HTTP 201').waitFor()
  assert.equal(await page.locator('.parcel').count(), Math.min(12, before + 1))
}
export async function more({ page }) {
  const count = await page.locator('.parcel').count()
  await button(page, 'Replay POST').click()
  await exact(page, 'HTTP 200').waitFor()
  assert.equal(await page.locator('.parcel').count(), count)
  await button(page, 'Mark In transit').click()
  await page.getByTestId('stage').filter({ hasText: 'In transit' }).waitFor()
  await button(page, 'Mark Delivered').click()
  await page.getByTestId('stage').filter({ hasText: 'Delivered' }).waitFor()
  await button(page, 'Replay POST').click()
  await page.locator('.terminal pre').last().filter({ hasText: 'Packed' }).waitFor()
  assert.equal(await page.getByTestId('stage').innerText(), 'Delivered')
  await button(page, 'Refresh').click()
  await page.locator('.terminal pre').last().filter({ hasText: 'Delivered' }).waitFor()
}
export async function probe({ url }) {
  const key = crypto.randomUUID(),
    payload = { city: 'Portland', label: 'Manifest' }
  const post = (data) => api(url, route, data, { headers: { 'Idempotency-Key': key } })
  const many = await Promise.all(Array.from({ length: 10 }, () => post(payload)))
  assert.equal(many.filter((r) => r.status === 201).length, 1)
  assert.equal(
    many.filter((r) => r.status === 200 && r.headers.get('Idempotency-Replayed') === 'true').length,
    9,
  )
  const tag = many[0].headers.get('etag')
  assert.ok(tag)
  const saved = await Promise.all(many.map((r) => r.json()))
  assert.ok(saved.every((r) => r.id === saved[0].id))
  const path = route + '/' + saved[0].id
  await status(await post({ ...payload, city: 'Boise' }), 409)
  await status(await api(url, route, payload), 400)
  const advance = (stage, t) =>
    api(url, path, { stage }, { method: 'PATCH', headers: t ? { 'If-Match': t } : {} })
  await status(await advance('Delivered', tag), 409)
  await status(await advance('In transit'), 428)
  const first = await advance('In transit', tag)
  assert.notEqual(first.headers.get('etag'), tag)
  await status(first, 200)
  await status(await advance('Delivered', tag), 412)
  await status(await advance('Delivered', first.headers.get('etag')), 200)
  await status(await fetch(url + route + '/invalid'), 404)
  const methods = await fetch(url + path, { method: 'OPTIONS' })
  await status(methods, 204)
  assert.match(methods.headers.get('allow'), /PATCH/)
  await status(await fetch(url + path, { method: 'DELETE' }), 405)
  const head = await fetch(url + path, { method: 'HEAD' })
  assert.equal(await status(head, 200), '')
  return {
    attempts: 10,
    uniqueRecords: 1,
    staleVersion: 412,
    missingVersion: 428,
    outOfOrder: 409,
    options: 204,
    unexpectedMethod: 405,
  }
}
