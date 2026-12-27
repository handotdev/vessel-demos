import { useEffect, useState } from 'react'
import { useHydrated, type PageProps } from 'vessel-react'
import { items } from '../lib/data.server'
import { Header, Footer, Copy, Metadata } from '../lib/components'
import { Landscape } from '../lib/landscape'

export const prerender = true
export function load() {
  return {
    items,
    categories: [...new Set(items.map((x) => x.category))].sort(),
    live: items.filter((x) => x.live).length,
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
  const filtered = results.length < data.items.length || q.length > 0
  return (
    <div className="wrap">
      <Metadata
        title="Vessel demos · React and TypeScript examples"
        description="Explore working Vessel applications with source, guides and standalone downloads. Try the static examples in your browser."
      />
      <Header />
      <main id="main">
        <div className="hero">
          <div className="intro">
            <h1>Vessel demos</h1>
            <p>
              {data.items.length} React apps with source code and guides. Try {data.live} in your
              browser or download any app to run locally.
            </p>
            <a className="first" href="./examples/ticket-booth/">
              Start with the ticket booth <span aria-hidden="true">→</span>
            </a>
          </div>
          <Landscape />
        </div>

        <div className="tools">
          <label className="search">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
            <input
              aria-keyshortcuts="/"
              disabled={!ready}
              type="search"
              aria-label="Search examples"
              maxLength={100}
              placeholder="Search apps and features"
              value={q}
              onChange={(e) => change({ q: e.target.value })}
            />
            <kbd aria-hidden="true">/</kbd>
          </label>
          <select
            className="categorySelect"
            value={category}
            aria-label="Category"
            disabled={!ready}
            onChange={(e) => change({ category: e.target.value })}
          >
            <option value="All">All topics</option>
            {data.categories.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          <select
            value={level}
            aria-label="Difficulty"
            disabled={!ready}
            onChange={(e) => change({ level: e.target.value })}
          >
            {levels.map((opt) => (
              <option key={opt}>{opt}</option>
            ))}
          </select>
          <button
            type="button"
            className="live"
            aria-label="Live demos only"
            aria-pressed={live}
            disabled={!ready}
            onClick={() => change({ live: !live })}
          >
            <span aria-hidden="true" className="dot" />
            <span>
              Live<span className="liveLabel"> demos only</span>
            </span>
          </button>
        </div>
        <div className="bar">
          <div role="group" aria-label="Category" className="categories">
            {['All', ...data.categories].map((name) => (
              <button
                key={name}
                aria-pressed={category === name}
                disabled={!ready}
                onClick={() => change({ category: name })}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="matches">
            <span role="status">
              {results.length} {results.length === 1 ? 'example' : 'examples'}
            </span>
            {filtered ? (
              <button className="clear" onClick={() => change(defaults)}>
                Clear filters
              </button>
            ) : (
              <a className="compareShortcut textLink" href="./compare/">
                Compare examples →
              </a>
            )}
          </div>
        </div>

        <section aria-label="Examples" className="cards">
          {results.map((demo, i) => (
            <article key={demo.id} className="card">
              <a className="open" href={'./examples/' + demo.id + '/'}>
                <div className="shot">
                  <img
                    width="1440"
                    height="960"
                    src={'./previews/' + demo.id + '.jpg'}
                    loading={i < 3 ? 'eager' : 'lazy'}
                    alt=""
                  />
                </div>
                <div className="line">
                  <h2>{demo.title}</h2>
                  <span aria-hidden="true" className="arrow">
                    ↗
                  </span>
                </div>
                <p>{demo.summary}</p>
              </a>
              <div className="cardFoot">
                <span>{demo.level}</span>
                <span>{demo.delivery}</span>
                {demo.live ? (
                  <a
                    className="try"
                    href={'./' + demo.tryPath}
                    aria-label={'Try live · ' + demo.title}
                  >
                    <i className="dot" />
                    Try live
                  </a>
                ) : (
                  <a
                    className="get"
                    href={'./download/' + demo.id + '.zip'}
                    download
                    aria-label={'ZIP ↓ Download ' + demo.title}
                  >
                    ZIP ↓
                  </a>
                )}
              </div>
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
            <h2>Run your first demo</h2>
            <p>
              Use Node.js 24 and npm 10 or newer. The examples include sample data and need no
              accounts or API keys.
            </p>
            <p>
              Have a ZIP? Unpack it, open a terminal in its folder and run <code>npm ci</code>, then{' '}
              <code>npm run dev</code>.
            </p>
          </div>
          <div>
            <h3>Or clone the collection</h3>
            <Copy
              command={
                'git clone https://github.com/handotdev/vessel-demos.git\ncd vessel-demos\nnpm ci\nnpm run dev -- ticket-booth'
              }
            />
            <p>
              Run <code>npm run list</code> for every example. Use <a href="./compare/">Compare</a>{' '}
              to inspect what each page sends to the browser.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
