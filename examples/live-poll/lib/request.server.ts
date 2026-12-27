export function cookie(request: Request, name: string) {
  return (
    request.headers
      .get('cookie')
      ?.split(';')
      .map((v) => v.trim())
      .find((v) => v.startsWith(name + '='))
      ?.slice(name.length + 1) ?? ''
  )
}
export function setCookie(headers: Headers, request: Request, name: string, value: string) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : ''
  headers.append('Set-Cookie', `${name}=${value}; Path=/; SameSite=Lax; HttpOnly${secure}`)
}
export function failure(status: number, error: string) {
  return Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } })
}
// All JSON mutations come from the local demo UI or its test client.
export async function readObject(request: Request): Promise<Record<string, unknown> | Response> {
  if (request.headers.get('origin') !== new URL(request.url).origin)
    return failure(403, 'Use this app to make changes.')
  if (
    request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json'
  )
    return failure(415, 'Send JSON.')
  try {
    const value = await request.json()
    if (value && typeof value === 'object' && !Array.isArray(value))
      return value as Record<string, unknown>
  } catch {
    /* Invalid input is a client error. */
  }
  return failure(400, 'Send a JSON object.')
}
