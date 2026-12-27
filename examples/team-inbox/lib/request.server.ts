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
