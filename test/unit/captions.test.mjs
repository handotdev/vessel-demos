import test from 'node:test'
import assert from 'node:assert/strict'
import { check, review } from '../../examples/captions/lib/check.ts'
test('WebVTT profile accepts BOM, CRLF and adjacent cues', () => {
  assert.deepEqual(
    check(
      '\uFEFFWEBVTT\r\n\r\n00:01.000 --> 00:02.000\r\nYes\r\n\r\n00:00:02.000 --> 00:00:04.500\r\nGo',
    ),
    { count: 2 },
  )
})
test('missing text, invalid start, negative and overlapping durations are flagged', () => {
  for (const fragment of [
    '00:01.000 --> 00:02.000',
    '00:65.000 --> 00:02.000\nA',
    '00:02.000 --> 00:01.000\nB',
    '00:00.000 --> 00:02.000\nA\n\n00:01.000 --> 00:03.000\nB',
  ])
    assert.ok(check('WEBVTT\n\n' + fragment).error)
})
test('rejects duplicate uploads and invalid UTF-8 before parsing', async () => {
  const input = new FormData()
  input.append('track', new File([new Uint8Array([255])], 'x.vtt'))
  assert.match((await review(input)).error, /UTF-8/)
  input.append('track', 'another')
  assert.match((await review(input)).error, /Choose one/)
})
