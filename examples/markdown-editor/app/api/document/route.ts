import { current, save } from '../../../lib/notebook.server'
import { readObject, failure } from '../../../lib/request.server'
export function GET() {
  return Response.json(current(), { headers: { 'Cache-Control': 'no-store' } })
}
export async function PUT(request: Request) {
  const input = await readObject(request)
  if (input instanceof Response) return input
  const { body, version } = input
  if (
    typeof body !== 'string' ||
    body.length > 50000 ||
    typeof version !== 'number' ||
    !Number.isSafeInteger(version)
  )
    return failure(422, 'Send a revision and at most 50,000 characters.')
  const result = save(body, version)
  if (!result)
    return Response.json(
      { error: 'This note changed elsewhere.', current: current() },
      { status: 409 },
    )
  return Response.json(result)
}
