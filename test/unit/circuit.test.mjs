import test from 'node:test'
import assert from 'node:assert/strict'
import { boards, turn, connected, hint } from '../../examples/circuit-game/lib/board.ts'
test('tracks rotate in place, without crossing adjacent rows', () => {
  for (let tile = 1; tile < 16; tile++) assert.equal(turn(turn(turn(turn(tile)))), tile)
  assert.deepEqual([...connected(Array(16).fill(10), 0)], [0, 1, 2, 3])
})
for (const board of boards)
  test(board.name + ' can be solved using the displayed hints', () => {
    const cells = board.initial.slice()
    const won = () => connected(cells, board.start).has(board.end) && Boolean(cells[board.end] & 2)
    assert.equal(won(), false)
    for (let n = 0; n < 16 && !won(); n++) {
      const clue = hint(board, cells)
      assert.ok(clue && clue.turns <= 3)
      for (let i = 0; i < clue.turns; i++) cells[clue.index] = turn(cells[clue.index])
    }
    assert.ok(won())
  })
