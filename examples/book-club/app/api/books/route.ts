import { invalidate } from 'vessel-react/server'
import { recommend } from '../../../lib/shelf.server'

// Native page actions clear the shared loader cache on success. An API write
// needs an explicit call, after the database has accepted the new book.
export async function POST(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin)
    return new Response(null, { status: 403 })
  if (
    request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json'
  )
    return new Response(null, { status: 415 })
  const fields = await request.json().catch(() => null)
  if (!fields || typeof fields !== 'object' || Array.isArray(fields))
    return new Response(null, { status: 400 })
  const result = recommend(fields)
  if (result.error) return Response.json(result, { status: 422 })
  invalidate()
  return Response.json(result, { status: 201 })
}
