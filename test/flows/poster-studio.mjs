import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { button, exact } from '../helpers.mjs'
export async function ready({ page }) {
  await page.locator('svg[aria-disabled="false"]').first().waitFor()
}
export async function task({ page }) {
  const target = page.locator('path[data-shape="8"]')
  const box = await target.boundingBox()
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + box.width / 3, y - box.height / 4, { steps: 6 })
  await page.mouse.up()
  assert.notEqual(await page.getByTestId('x').innerText(), 'X 106')
  await exact(page, '11 layers · 1 undo step').waitFor()
}
export async function more({ page }) {
  const moved = await page.getByTestId('x').innerText()
  await button(page, 'Undo').click()
  assert.equal(await page.getByTestId('x').innerText(), 'X 106')
  await button(page, 'Redo').click()
  assert.equal(await page.getByTestId('x').innerText(), moved)
  await page.locator('.canvas').press('Shift+ArrowRight')
  assert.equal(await page.getByTestId('x').innerText(), 'X ' + (Number(moved.slice(2)) + 10))
  await button(page, 'Circle').click()
  await button(page, 'Set fill #fa603d').click()
  assert.equal(await page.locator('path[data-shape="12"]').getAttribute('fill'), '#fa603d')
  const download = page.waitForEvent('download')
  await button(page, 'Export SVG ↓').click()
  const svg = await readFile(await (await download).path(), 'utf8')
  assert.equal(svg.match(/<path /g).length, 12)
  assert.equal(
    await page.evaluate(
      (value) => new DOMParser().parseFromString(value, 'image/svg+xml').documentElement.tagName,
      svg,
    ),
    'svg',
  )
  assert.doesNotMatch(svg, /handle|script|data-shape/)
  await button(page, 'Delete layer').click()
  assert.equal(await page.locator('path[data-shape]').count(), 11)
}
