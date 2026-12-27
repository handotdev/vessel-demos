import { aggregate } from '../../../lib/stats.server'
export function GET(request: Request) {
  return Response.json(aggregate(request.url))
}
