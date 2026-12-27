import type { LoadContext, PageProps } from 'vessel-react'
import { prints } from '../../../lib/prints.server'
export const prerender = true
export function generateStaticParams() {
  return prints.map(({ slug }) => ({ slug }))
}
export function load({ params }: LoadContext<'slug'>) {
  const index = prints.findIndex((print) => print.slug === params.slug)
  if (index < 0) throw new Response('Print missing', { status: 404 })
  return { print: prints[index], next: prints[(index + 1) % prints.length] }
}
export default function Print({ data }: PageProps<typeof load>) {
  return (
    <main className="detail">
      <title>{data.print.title + ' | Offset'}</title>
      <img width="500" height="600" src={data.print.image} alt={data.print.alt} />
      <div className="info">
        <span>Print {data.print.number} / 06</span>
        <h1>{data.print.title}</h1>
        <p>{data.print.note}</p>
        <span>{data.print.ink} · 50 × 60 cm</span>
        <a href={data.print.image} download>
          Download SVG ↓
        </a>
        <a href={data.next.href}>Next print · {data.next.title} →</a>
        <a href="/">All prints</a>
      </div>
    </main>
  )
}
