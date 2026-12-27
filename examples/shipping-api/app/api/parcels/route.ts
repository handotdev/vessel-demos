import { create, recent } from '../../../lib/store.server'
export function GET() {
  return Response.json({ items: recent() })
}
export function POST(request: Request) {
  return create(request)
}
