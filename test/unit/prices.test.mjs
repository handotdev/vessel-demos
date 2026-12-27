import assert from 'node:assert/strict'
import test from 'node:test'
import { quote, validBag } from '../../examples/storefront/lib/catalog.ts'
test('quotes use cents, free delivery threshold and server-owned prices', () => {
  assert.deepEqual(quote({}), { subtotal: 0, delivery: 0, total: 0 })
  assert.equal(quote({ cove: 2 }).total, 7600)
  assert.equal(quote({ dune: 1, milk: 2 }).delivery, 800)
  assert.equal(quote({ cove: 3 }).total, 10200)
  assert.equal(quote({ lake: 1, cove: 1 }).delivery, 0)
})
test('only integer, in-stock known SKUs survive', () => {
  assert.equal(validBag({ cove: 6 }), true)
  for (const bad of [
    null,
    [],
    0,
    { cove: 7 },
    { cove: 0 },
    { milk: 1.2 },
    { lake: '1' },
    { shoe: 1 },
    JSON.parse('{"__proto__": 1}'),
  ])
    assert.equal(validBag(bad), false)
})
