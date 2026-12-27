import assert from 'node:assert/strict'
import test from 'node:test'
import { clamp, start, box, river } from '../../examples/city-map/lib/geo.ts'
import { places } from '../../examples/city-map/lib/places.server.ts'
test('map stays in bounds and fixtures never fall in the river', () => {
  assert.equal(box(start), '0 0 1000 650')
  assert.deepEqual(clamp({ x: -400, y: 4000, zoom: 10 }), { x: 100, y: 585, zoom: 5 })
  const data = places(480)
  assert.deepEqual(data, places(480))
  assert.equal(new Set(data.map((p) => p.name)).size, 480)
  assert.ok(data.every((p) => Math.abs(p.y - river(p.x)) >= 44))
})
