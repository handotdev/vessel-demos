import { byID, send, advance } from '../../../../lib/store.server'
import { failure } from '../../../../lib/request.server'
type Context = { params: { id: string } }
export function GET(_request: Request, { params }: Context) {
  const item = byID(params.id)
  return item ? send(item) : failure(404, 'Parcel not found.')
}
export function PATCH(request: Request, { params }: Context) {
  return advance(request, params.id)
}
