import test from 'node:test'
import assert from 'node:assert/strict'
import { aggregate, csv } from '../../examples/analytics/lib/stats.server.ts'
test('totals match daily rows and independent channel groups', () => {
  for (const filter of ['?days=90', '?days=7&channel=Referral', '?days=28&channel=Direct']) {
    const report = aggregate('http://localhost/' + filter)
    for (const metric of ['visits', 'orders', 'sales']) {
      for (const series of [report.series, report.breakdown])
        assert.equal(
          series.reduce((n, row) => n + row[metric], 0),
          report[metric],
        )
    }
    const lines = csv(report).trim().split('\r\n')
    assert.equal(lines.length, report.period + 1)
    assert.equal(
      lines.slice(1).reduce((n, line) => n + Math.round(Number(line.split(',')[3]) * 100), 0),
      report.sales,
    )
  }
})
