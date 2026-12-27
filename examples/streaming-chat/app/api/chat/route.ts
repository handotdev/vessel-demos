import { setTimeout as pause } from 'node:timers/promises'
import { chunks } from '../../../lib/answers.server'
import { failure, readObject } from '../../../lib/request.server'
let active = 0,
  completed = 0,
  cancelled = 0
export function GET() {
  return Response.json({ active, completed, cancelled })
}
export async function POST(request: Request) {
  const data = await readObject(request)
  if (data instanceof Response) return data
  const text = typeof data.prompt === 'string' ? data.prompt.trim() : ''
  if (!text || text.length > 500) return failure(422, 'Write a message of 1 to 500 characters.')
  const tokens = chunks(text)
  const encoder = new TextEncoder()
  const shutdown = new AbortController()
  let cursor = 0
  active++
  function finish(done = false) {
    if (shutdown.signal.aborted) return
    active--
    if (done) completed++
    else cancelled++
    request.signal.removeEventListener('abort', onAbort)
    shutdown.abort()
  }
  function onAbort() {
    finish(false)
  }
  request.signal.addEventListener('abort', onAbort, { once: true })
  const output = new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (cursor > 0) await pause(42, null, { signal: shutdown.signal }).catch(() => {})
      if (shutdown.signal.aborted) {
        controller.close()
        return
      }
      controller.enqueue(encoder.encode(tokens[cursor++]))
      if (cursor === tokens.length) {
        finish(true)
        controller.close()
      }
    },
    cancel() {
      finish(false)
    },
  })
  return new Response(output, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store, no-transform',
      'X-Demo-Chunks': String(tokens.length),
    },
  })
}
