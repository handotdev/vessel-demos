import { useEffect, useState } from 'react'
import { useHydrated, type PageProps } from 'vessel-react'
import { items } from '../lib/data.server'
import { Header, Footer, Copy, Metadata } from '../lib/components'
import { repo } from '../lib/site'

export const prerender = true
export function load() {
  return {
    items,
    categories: [...new Set(items.map((x) => x.category))].sort(),
  }
}

const defaults = { q: '', category: 'All', level: 'All levels', live: false }
const levels = ['All levels', 'Start', 'Build', 'Deep dive']
type Filters = typeof defaults

export default function Gallery({ data }: PageProps<typeof load>) {
  const ready = useHydrated()
  const [filters, setFilters] = useState(defaults)
  const { q, category, level, live } = filters

  // Keep a link to the current search without adding history for each keystroke.
  function change(next: Partial<Filters>) {
    const value = { ...filters, ...next }
    const url = new URL(location.href)
    url.search = ''
    if (value.q) url.searchParams.set('q', value.q)
    if (value.category !== defaults.category) url.searchParams.set('category', value.category)
    if (value.level !== defaults.level) url.searchParams.set('level', value.level)
    if (value.live) url.searchParams.set('live', '1')
    history.replaceState(history.state, '', url)
    setFilters(value)
  }
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const category = params.get('category') ?? ''
    const level = params.get('level') ?? ''
    setFilters({
      q: (params.get('q') ?? '').slice(0, 100),
      category: data.categories.includes(category) ? category : 'All',
      level: levels.includes(level) ? level : defaults.level,
      live: params.get('live') === '1',
    })
    const shortcut = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        document.activeElement?.tagName !== 'INPUT'
      ) {
        event.preventDefault()
        document.querySelector<HTMLInputElement>('input[type=search]')?.focus()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [data.categories])

  const results = data.items.filter((item) => {
    if (
      (live && !item.live) ||
      (category !== 'All' && item.category !== category) ||
      (level !== defaults.level && item.level !== level)
    )
      return false
    const haystack = [
      item.title,
      item.name,
      item.id,
      item.category,
      item.summary,
      item.delivery,
      ...item.tags,
    ]
      .join(' ')
      .toLowerCase()
    return q
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((word) => haystack.includes(word))
  })
  const filtered =
    live || level !== defaults.level || category !== defaults.category || q.length > 0
  return (
    <div className="wrap">
      <Metadata
        title="Vessel demos · React and TypeScript examples"
        description="Explore working Vessel applications with source, guides and standalone downloads. Try the static examples in your browser."
      />
      <Header />
      <main id="main">
        <div className="tools" role="search" aria-label="Filter examples">
          <label className="search">
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
            <input
              type="search"
              aria-label="Search examples"
              aria-keyshortcuts="/"
              placeholder={`Search ${data.items.length} examples`}
              disabled={!ready}
              maxLength={100}
              value={q}
              onChange={(event) => change({ q: event.target.value })}
            />
          </label>
          <select
            aria-label="Category"
            disabled={!ready}
            value={category}
            onChange={(event) => change({ category: event.target.value })}
          >
            <option value="All">All categories</option>
            {data.categories.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          <select
            aria-label="Difficulty"
            disabled={!ready}
            value={level}
            onChange={(event) => change({ level: event.target.value })}
          >
            {levels.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          <label className="live">
            <input
              type="checkbox"
              disabled={!ready}
              checked={live}
              onChange={(event) => change({ live: event.target.checked })}
            />
            Live only
          </label>
        </div>
        <div className="matches">
          <span role="status">
            {filtered && `${results.length} ${results.length === 1 ? 'example' : 'examples'}`}
          </span>
          {filtered && (
            <button className="clear" onClick={() => change(defaults)}>
              Clear filters
            </button>
          )}
        </div>
        <section aria-label="Examples" className="cards">
          {results.map((demo, i) => (
            <article key={demo.id} className="card">
              <h2>
                <a className="open" href={'./examples/' + demo.id + '/'}>
                  <img
                    width="1440"
                    height="960"
                    className="shot"
                    src={'./previews/' + demo.id + '.jpg'}
                    loading={i < 3 ? 'eager' : 'lazy'}
                    alt=""
                  />
                  <span>{demo.title}</span>
                </a>
              </h2>
              {demo.live ? (
                <a
                  className="shortcut"
                  href={'./' + demo.tryPath}
                  aria-label={'Live demo of ' + demo.title}
                >
                  Live <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <a
                  className="shortcut"
                  href={'./download/' + demo.id + '.zip'}
                  download
                  aria-label={'ZIP download for ' + demo.title}
                >
                  ZIP <span aria-hidden="true">↓</span>
                </a>
              )}
            </article>
          ))}
        </section>
        {results.length === 0 && (
          <div className="empty">
            <h2>No matching examples</h2>
            <button onClick={() => change(defaults)} className="btn">
              Show every project
            </button>
          </div>
        )}
        <section className="start" id="start">
          <div>
            <h2>Quick start</h2>
            <p>
              Download an example, unzip it and run these commands in its folder. Use Node.js 24 and
              npm 10 or newer.
            </p>
            <a className="textLink" href={repo + '/blob/main/docs/running.md'}>
              Setup guide
            </a>
          </div>
          <Copy command={'npm ci\nnpm run dev'} />
        </section>
      </main>
      <Footer />
    </div>
  )
}
