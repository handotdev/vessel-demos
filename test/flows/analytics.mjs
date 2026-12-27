import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { button, heading } from '../helpers.mjs'
export async function task({ page }) {
  const previous = await page.locator('.stats').innerText()
  await page.getByLabel('Period').selectOption('7')
  await page.locator('.summary[data-period="7"]').waitFor()
  assert.notEqual(await page.locator('.stats').innerText(), previous)
}
export async function more({ page }) {
  await page.getByLabel('Channel', { exact: true }).selectOption('Search')
  await page.locator('.summary[data-channel="Search"]').waitFor()
  await button(page, 'Sales').click()
  await heading(page, 'Daily sales').waitFor()
  const label = await page.locator('.current').innerText()
  await page.getByLabel('Inspect day').press('ArrowLeft')
  assert.notEqual(await page.locator('.current').innerText(), label)
  await page.locator('summary').click()
  assert.equal(await page.locator('tbody tr').count(), 7)
  const promised = page.waitForEvent('download')
  await page.getByRole('link', { name: /Export CSV/ }).click()
  const download = await promised
  assert.equal(download.suggestedFilename(), 'pulse-7.csv')
  const records = (await readFile(await download.path(), 'utf8')).trim().split('\r\n')
  assert.equal(records.length, 8)
  assert.equal(
    records[1].split(',')[1],
    await page.locator('tbody tr:first-child td:nth-child(2)').innerText(),
  )
}
export async function probe({ url }) {
  const report = await (await fetch(url + '/api/report?days=90')).json()
  assert.equal(report.visits, 50000)
  assert.equal(report.series.length, 90)
  return { rows: report.visits, points: report.series.length }
}
