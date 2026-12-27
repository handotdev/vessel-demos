import assert from 'node:assert/strict'
import test from 'node:test'
import { cents, reconcile, example } from '../../examples/csv-import/lib/reconcile.ts'
test('currency parser rejects fractions of a cent and exponential notation', () => {
  for (const [raw, value] of [
    ['-0.01', -1],
    ['1.2', 120],
    ['19.91', 1991],
    ['1e7', null],
    ['1.999', null],
    ['$5', null],
  ])
    assert.equal(cents(raw), value)
})
test('CSV reader handles commas in quotes, duplicate references and validation errors', () => {
  const output = reconcile(example, [])
  assert.equal(output.filter((row) => !row.reason).length, 4)
  assert.equal(output[1].entry.vendor, 'Ink, Paper & Co.')
  assert.equal(output[3].reason, 'Duplicate')
  assert.equal(reconcile(example, [output[1].entry])[1].reason, 'Duplicate')
  assert.throws(() => reconcile('bad,columns', []))
  assert.equal(
    reconcile('ref,date,vendor,amount\nL,2025-02-29,x,0.01', [])[0].reason,
    'Invalid date',
  )
})
