import test from 'node:test'
import assert from 'node:assert/strict'
import { paths, getGuide } from '../../examples/docs/lib/guides.server.ts'
test('all guides link in a closed loop and produce valid events', () => {
  const all = paths()
  assert.equal(new Set(all).size, all.length)
  for (const [i, key] of all.entries()) {
    const guide = getGuide(key)
    assert.equal(guide.next.href, '/guide/' + all[(i + 1) % all.length])
    assert.equal(JSON.parse(guide.example).sequence, 108 + i)
  }
  assert.throws(
    () => getGuide('archive/session-1'),
    (e) => e.status === 404,
  )
  assert.throws(
    () => getGuide('nobody/home'),
    (e) => e.status === 404,
  )
})
