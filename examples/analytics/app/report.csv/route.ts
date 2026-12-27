import { aggregate, csv } from '../../lib/stats.server'
export function GET(request: Request) {
  const data = aggregate(request.url)
  return new Response(csv(data), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="pulse-' + data.period + '.csv"',
    },
  })
}
