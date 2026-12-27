import { snapshot, voter, vote, currentRevision } from '../../../lib/store.server'
import { choices, type Snapshot } from '../../../lib/poll'
import { failure, readObject } from '../../../lib/request.server'
const clients = new Set<(value: Snapshot) => void>()
const encode = new TextEncoder()
let refresh: ReturnType<typeof setInterval> | undefined
let lastBroadcast = -1

function broadcast(value: Snapshot) {
  if (value.revision <= lastBroadcast) return
  lastBroadcast = value.revision
  for (const push of clients) push(value)
}

// A second process sharing this SQLite file has its own subscriber list.
// Only one revision check runs per active listener process, regardless of room size.
function followChanges(initial: Snapshot) {
  if (refresh || process.env.DEMO_ROOM_FOLLOW !== '1') return
  lastBroadcast = initial.revision
  refresh = setInterval(() => {
    try {
      if (currentRevision() > lastBroadcast) broadcast(snapshot())
    } catch {
      // Streams also refresh from a new snapshot when they reconnect.
      console.warn('Could not read the current poll revision. Trying again on the next check.')
    }
  }, 250)
  refresh.unref()
}
export function GET(request: Request) {
  if (!new URL(request.url).searchParams.has('live'))
    return Response.json({ ...snapshot(), subscribers: clients.size, following: !!refresh })
  let dispose = () => {}
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false
      let sent = -1
      const push = (value: Snapshot) => {
        if (closed || value.revision <= sent) return
        sent = value.revision
        if ((controller.desiredSize ?? 0) <= 0) {
          dispose()
          return
        }
        controller.enqueue(
          encode.encode(
            'retry: 750\nid: ' + value.revision + '\ndata: ' + JSON.stringify(value) + '\n\n',
          ),
        )
      }
      // End this quiet stream before the idle timeout. EventSource will reconnect
      // and receive the latest totals, including votes made during the gap.
      const timer = setTimeout(() => dispose(), 6500)
      dispose = () => {
        if (closed) return
        closed = true
        clearTimeout(timer)
        clients.delete(push)
        if (!clients.size && refresh) {
          clearInterval(refresh)
          refresh = undefined
        }
        request.signal.removeEventListener('abort', dispose)
        try {
          controller.close()
        } catch {
          /* Already closed by the reader. */
        }
      }
      clients.add(push)
      request.signal.addEventListener('abort', dispose, { once: true })
      const initial = snapshot()
      push(initial)
      followChanges(initial)
    },
    cancel() {
      dispose()
    },
  })
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store, no-transform',
    },
  })
}
export async function POST(request: Request) {
  const data = await readObject(request)
  if (data instanceof Response) return data
  const id = voter(request)
  if (!id) return failure(401, 'Reload to join the room.')
  const choice = choices.find((item) => item.key === data.choice)
  if (!choice) return failure(422, 'Choose an available workshop.')
  const next = vote(id, choice.key)
  broadcast(next)
  return Response.json(next)
}
