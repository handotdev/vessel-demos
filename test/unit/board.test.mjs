import test from 'node:test'
import assert from 'node:assert/strict'
import { isTeam, parseIssue, matches, merge } from '../../examples/issue-tracker/lib/model.ts'
const issue = { title: 'Import docs', assignee: 'Ari', phase: 'Done', id: 1001, version: 1 }
test('ticket fields are normalized and bounded', () => {
  assert.deepEqual(parseIssue({ ...issue, title: ' Import docs ' }), {
    title: 'Import docs',
    assignee: 'Ari',
    phase: 'Done',
  })
  for (const patch of [
    { title: '  ' },
    { phase: 'done' },
    { assignee: 'nobody' },
    { title: 'a'.repeat(101) },
  ])
    assert.equal(parseIssue({ ...issue, ...patch }), null)
  assert.equal(isTeam('Prism'), true)
  assert.equal(isTeam('Other'), false)
})
test('search combines number or title with owner, merge replaces once', () => {
  assert.equal(matches(issue, ' TR-1001 ', 'Ari'), true)
  assert.equal(matches(issue, 'docs', 'Theo'), false)
  assert.equal(matches(issue, 'impo', ''), true)
  assert.deepEqual(merge([issue], { ...issue, version: 2 }), [{ ...issue, version: 2 }])
})
