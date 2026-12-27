import { periods, channels, type Report, type Point } from './model.ts'
const size = Number(process.env.DEMO_VISITS || 50000)
if (!Number.isInteger(size) || size < 100 || size > 2000000)
  throw Error('Use 100 to 2,000,000 visits')
let state = 2718
function rng() {
  state = (state * 16807) % 2147483647
  return state / 2147483647
}
// A fixed 90-day window with weekday variation, a changing mix and a seasonal peak.
const visits = new Uint32Array(size * 3)
for (let i = 0; i < size; i++) {
  let day = 0
  do {
    day = Math.floor(rng() * 90)
  } while (rng() > 0.49 + 0.0035 * day + 0.13 * Math.sin(day * 0.55) + 0.11 * Math.cos(day * 0.9))
  const mix = rng()
  const source = mix < 0.4 ? 1 : mix < 0.66 ? 2 : mix < 0.86 ? 3 : 4
  const sale = rng() < (source === 2 ? 0.063 : 0.028) ? 100 * (18 + Math.floor(rng() * 140)) : 0
  visits.set([day, source, sale], i * 3)
}
export function aggregate(url: string): Report {
  const filters = new URL(url).searchParams
  const period = periods.find((p) => String(p) === filters.get('days')) ?? 28
  const channel = channels.find((c) => c === filters.get('channel')) ?? channels[0]
  const sourceId = channels.indexOf(channel)
  const start = 90 - period
  const series: Point[] = Array.from({ length: period }, (_, i) => {
    const date = new Date(Date.UTC(2026, 6, 1 + start + i))
    return {
      day: date.toISOString().slice(0, 10),
      label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
      visits: 0,
      orders: 0,
      sales: 0,
    }
  })
  const groups = channels.slice(1).map((source) => ({ source, visits: 0, orders: 0, sales: 0 }))
  let orders = 0,
    sales = 0,
    total = 0
  for (let i = 0; i < visits.length; i += 3) {
    const day = visits[i],
      source = visits[i + 1],
      price = visits[i + 2]
    if (day < start || (sourceId && source !== sourceId)) continue
    const row = series[day - start]
    const group = groups[source - 1]
    row.visits++
    group.visits++
    total++
    if (price) {
      row.orders++
      group.orders++
      orders++
      row.sales += price
      group.sales += price
      sales += price
    }
  }
  return {
    period,
    channel,
    series,
    visits: total,
    sales,
    orders,
    breakdown: groups.filter((row) => !sourceId || row.source === channel),
  }
}
export function csv(data: Report) {
  return (
    [
      'date,visits,orders,sales_usd',
      ...data.series.map((row) =>
        [row.day, row.visits, row.orders, (row.sales / 100).toFixed(2)].join(','),
      ),
    ].join('\r\n') + '\r\n'
  )
}
