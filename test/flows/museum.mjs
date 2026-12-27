import assert from 'node:assert/strict'
import { heading } from '../helpers.mjs'
export async function task({ page }) {
  await page.locator('article a').first().click()
  await heading(page, 'Arc').waitFor()
  await page.getByRole('link', { name: 'Español' }).click()
  await heading(page, 'Arco').waitFor()
  assert.equal(await page.locator('main').getAttribute('lang'), 'es')
  await page.getByRole('link', { name: /Siguiente/ }).click()
  await heading(page, 'Bisagra').waitFor()
  await page.getByRole('link', { name: 'English' }).click()
  await heading(page, 'Hinge').waitFor()
}
export const native = task
export async function probe({ url }) {
  for (const path of ['/de/arc', '/en/missing']) assert.equal((await fetch(url + path)).status, 404)
}
