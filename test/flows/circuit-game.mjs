import { button } from '../helpers.mjs'
import { boards, hint, turn } from '../../examples/circuit-game/lib/board.ts'
export async function ready({ page }) {
  await page.locator('button:enabled').first().waitFor()
}
export async function task({ page }) {
  const tiles = page.getByRole('group').getByRole('button')
  await tiles.first().press('Space')
  await page.getByRole('status').filter({ hasText: '1 move' }).waitFor()
  await button(page, 'Reset').click()
  await button(page, 'Get hint').click()
  await page.locator('[data-hint=true]').waitFor()
  const cells = boards[0].initial.slice()
  for (let i = 0; i < 16; i++) {
    const clue = hint(boards[0], cells)
    if (!clue) break
    for (let n = 0; n < clue.turns; n++) {
      await tiles.nth(clue.index).click()
      cells[clue.index] = turn(cells[clue.index])
    }
  }
  await button(page, 'Next puzzle').click()
  await page.getByRole('heading', { name: 'Side track' }).waitFor()
}
