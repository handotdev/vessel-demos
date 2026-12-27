import { randomUUID } from 'node:crypto'
import { quote, validBag } from '../../../lib/catalog'
import { failure, readObject } from '../../../lib/request.server'
export async function POST(request: Request) {
  const data = await readObject(request)
  if (data instanceof Response) return data
  if (!validBag(data.items) || !Object.keys(data.items).length)
    return failure(422, 'Check the available quantities and try again.')
  const bill = quote(data.items)
  return Response.json(
    { reference: 'CC-' + randomUUID().slice(0, 8).toUpperCase(), ...bill },
    { status: 201, headers: { 'Cache-Control': 'no-store' } },
  )
}
