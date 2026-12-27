import assert from 'node:assert/strict'
import { button, exact, heading } from '../helpers.mjs'
export async function ready({ page }) {
  await page.locator('input[type="search"]:enabled').waitFor()
}
export async function task({ page }) {
  await button(page, 'Parks').click()
  await exact(page, '120 places').waitFor()
  assert.equal(await page.locator('.pin').count(), 120)
}
export async function more({ page }) {
  await page.getByRole('searchbox').fill('Lime Gardens')
  await exact(page, '5 places').waitFor()
  await page.locator('.place').first().click()
  await heading(page, 'Lime Gardens').waitFor()
  await button(page, 'Zoom in').click()
  await exact(page, '250%').waitFor()
  const map = page.locator('.city')
  const original = await map.getAttribute('viewBox')
  await map.press('ArrowLeft')
  if (original === (await map.getAttribute('viewBox'))) await map.press('ArrowRight')
  assert.notEqual(await map.getAttribute('viewBox'), original)
  await button(page, 'Fit city').click()
  await exact(page, '100%').waitFor()
  await page.getByRole('searchbox').clear()
  await button(page, 'All').click()
  await button(page, 'Next').click()
  await exact(page, '2 / 80').waitFor()
  await button(page, 'Previous').click()
  await button(page, 'Zoom in').click()
  const { x, y, width, height } = await map.boundingBox()
  const before = await map.getAttribute('viewBox')
  await page.mouse.move(x + width * 0.5, y + height * 0.5)
  await page.mouse.down()
  await page.mouse.move(x + width * 0.44, y + height * 0.56, { steps: 6 })
  await page.mouse.up()
  assert.notEqual(await map.getAttribute('viewBox'), before)
}
