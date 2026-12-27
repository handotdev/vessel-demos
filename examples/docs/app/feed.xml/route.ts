import { entries } from '../../lib/guides.server'
export const prerender = true
export function GET() {
  const root = 'https://relay.example'
  const items = entries().map(
    (item) =>
      '<item><title>' +
      item.title +
      '</title><link>' +
      root +
      '/guide/' +
      item.path +
      '</link><description>' +
      item.summary +
      '</description></item>',
  )
  return new Response(
    '<?xml version="1.0"?><rss version="2.0"><channel><title>Relay guides</title><link>' +
      root +
      '</link><description>Recording API updates</description>' +
      items.join('') +
      '</channel></rss>',
    { headers: { 'Content-Type': 'application/rss+xml' } },
  )
}
