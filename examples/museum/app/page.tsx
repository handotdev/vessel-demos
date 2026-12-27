import type { PageProps } from 'vessel-react'
import { collection } from '../lib/collection.server'

export const prerender = true
export function load() {
  return {
    works: collection.map(({ slug, year, en, es }) => ({
      year,
      src: '/' + slug + '.svg',
      en: en.name,
      es: es.name,
      alt: en.alt,
      english: '/en/' + slug,
      spanish: '/es/' + slug,
    })),
  }
}
export default function Hall({ data }: PageProps<typeof load>) {
  return (
    <main>
      <title>Light at home | Forma</title>
      <div className="title">
        <h1>
          Light at home
          <br />
          <i lang="es">La luz en casa</i>
        </h1>
        <p>
          Room 04 / <span lang="es">Sala 04</span>
          <br />
          1965 - 1978
        </p>
      </div>
      <div className="objects">
        {data.works.map((work) => (
          <article key={work.src}>
            <a href={work.english}>
              <img width="460" height="512" src={work.src} alt={work.alt} />
              <h2>
                {work.en} <span>↗</span>
              </h2>
            </a>
            <a className="spanish" href={work.spanish} hrefLang="es" lang="es">
              {work.es} <small>Español ↗</small>
            </a>
          </article>
        ))}
      </div>
    </main>
  )
}
