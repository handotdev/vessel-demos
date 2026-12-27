import { loadBoard, mutate } from '../../../lib/board.server'
export function GET(request: Request) {
  const board = loadBoard(request.url)
  return Response.json(board, { headers: { 'Cache-Control': 'no-store' } })
}
export function POST(request: Request) {
  return mutate(request, true)
}
export function PATCH(request: Request) {
  return mutate(request, false)
}
