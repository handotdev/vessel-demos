import test from 'node:test'
import assert from 'node:assert/strict'
import { remember, recover } from '../../examples/markdown-editor/lib/recovery.ts'

const base = { version: 3, body: 'A' }
const edit = { base, body: 'B' }
const storage = () => {
  const cache = new Map()
  return {
    setItem: (key, value) => cache.set(key, value),
    getItem: (key) => cache.get(key) ?? null,
    removeItem: (key) => cache.delete(key),
  }
}
test('draft recovery restores an unsaved revision and clears it on save', () => {
  const shared = storage()
  const first = { sessionStorage: shared }
  remember(first, edit)
  const reopened = { sessionStorage: shared }
  assert.deepEqual(recover(reopened, base), { ...edit, conflict: null })
  assert.equal(recover(reopened, { version: 4, body: 'B' }), null)
  remember(reopened, null)
  assert.equal(recover({ sessionStorage: shared }, base), null)
})
test('recovered text can never silently replace a diverged document', () => {
  const tab = { sessionStorage: storage() }
  remember(tab, edit)
  for (const other of [
    { version: 4, body: 'C' },
    { version: 3, body: 'D' },
    { version: 4, body: 'A' },
  ]) {
    assert.deepEqual(recover(tab, other), { ...edit, conflict: other })
  }
})
test('invalid storage and disabled storage have safe, per-tab fallbacks', () => {
  const blocked = () => ({
    get sessionStorage() {
      throw new Error('blocked')
    },
  })
  const t = blocked()
  assert.equal(recover(t, base), null)
  remember(t, edit)
  assert.equal(recover(t, base).body, 'B')
  assert.equal(recover(blocked(), base), null)
  remember(t, null)
  assert.equal(recover(t, base), null)
  for (const value of [
    'invalid',
    'null',
    '{}',
    JSON.stringify({ ...edit, body: 'C'.repeat(50001) }),
    JSON.stringify({ body: 'E', base: { body: 'A', version: 0 } }),
  ]) {
    assert.equal(recover({ sessionStorage: { getItem: () => value } }, base), null)
  }
})
