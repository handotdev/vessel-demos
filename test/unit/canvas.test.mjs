import assert from 'node:assert/strict'
import test from 'node:test'
import { begin, place, redo, undo, record } from '../../examples/poster-studio/lib/model.ts'
test('shape history undoes a full gesture, branches cleanly and stays bounded', () => {
  let current = begin()
  const changed = record(current, current.present.slice(0, -1))
  assert.deepEqual(undo(changed).present, current.present)
  assert.deepEqual(redo(undo(changed)), changed)
  assert.equal(record(undo(changed), current.present.slice(0, -2)).future.length, 0)
  for (let i = 0; i < 70; i++) current = record(current, [...current.present])
  assert.equal(current.past.length, 50)
  const dot = current.present[7]
  assert.deepEqual(place(dot, 5000, -12), { ...dot, x: 900 - dot.w, y: 0 })
})
