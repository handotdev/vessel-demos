import assert from 'node:assert/strict'
import test from 'node:test'
import { chunks, answer } from '../../examples/streaming-chat/lib/answers.server.ts'
test('stream chunks preserve the complete scripted answer, including UTF-8', () => {
  for (const query of ['art', 'coffee', 'other', 'Walk', 'rain']) {
    assert.ok(chunks(query).length > 10)
    assert.equal(chunks(query).join(''), answer(query))
  }
  assert.match(answer('coffee'), /café/)
})
