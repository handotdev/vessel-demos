export class RequestError extends Error {
  status: number
  response: Record<string, unknown>
  constructor(status: number, body: Record<string, unknown>) {
    super(typeof body.error === 'string' ? body.error : 'Request failed (' + status + ')')
    this.status = status
    this.response = body
  }
}
export async function json<T>(
  path: string,
  options: {
    method?: string
    body?: unknown
    signal?: AbortSignal
    headers?: Record<string, string>
  } = {},
): Promise<T> {
  const { method, body, signal, headers } = options
  const response = await fetch(path, {
    method: method ?? (body === undefined ? 'GET' : 'POST'),
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers },
    signal,
    cache: 'no-store',
  })
  const data = await response.json().catch(() => {
    throw new Error('Unexpected server response.')
  })
  if (!response.ok) throw new RequestError(response.status, data)
  return data
}
export function message(error: unknown) {
  return error instanceof Error ? error.message : 'Please try again.'
}
