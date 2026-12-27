import { heading } from '../helpers.mjs'
export async function ready({ page }) {
  await page.locator('input[type="range"]:enabled').waitFor()
}
export async function task({ page }) {
  await page.getByRole('slider').press('ArrowRight')
  await page.getByText('2h 40m', { exact: true }).waitFor()
}
export async function more({ page }) {
  await page.getByText(/Next walk/).click()
  await heading(page, 'Beneath the cedars').waitFor()
}
export const native = more
