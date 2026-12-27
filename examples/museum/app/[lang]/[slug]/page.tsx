import type { LoadContext, PageProps } from 'vessel-react'
import { collection, languages, objectLabel } from '../../../lib/collection.server'
export const prerender = true
export function generateStaticParams() {
  return languages.flatMap((lang) => collection.map(({ slug }) => ({ lang, slug })))
}
export function load({ params }: LoadContext<'lang' | 'slug'>) {
  return objectLabel(params.lang, params.slug)
}
export default function Label({ data }: PageProps<typeof load>) {
  return (
    <main lang={data.lang} className="label">
      <title>{data.name + ' | Forma'}</title>
      <img width="460" height="512" src={data.src} alt={data.alt} />
      <section>
        <nav>
          <a href="/">{data.allLabel}</a>
          <a lang={data.other} hrefLang={data.other} href={data.switchUrl}>
            {data.switchLabel}
          </a>
        </nav>
        <p>{data.number} / 03</p>
        <h1>{data.name}</h1>
        <p>
          {data.year} · {data.medium}
        </p>
        <p className="note">{data.note}</p>
        <a href={data.nextUrl}>
          {data.nextLabel} · {data.nextTitle} →
        </a>
      </section>
    </main>
  )
}
