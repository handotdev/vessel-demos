import { useContext, useEffect, useRef, useState } from 'react'
import { GitHubIcon, Mark, Menu, Moon, Sun } from './icons'
import { Theme } from './theme'
import { useHydrated } from 'vessel-react'
import { repo, origin, base } from './site'

type PageInfo = {
  title: string
  description: string
  path?: string
  screenshot?: string
  alt?: string
}

export function Metadata({
  title,
  description,
  path = '',
  screenshot = 'gallery.jpg',
  alt = 'The Vessel example gallery',
}: PageInfo) {
  const url = origin + base + path
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={origin + base + screenshot} />
      <meta property="og:image:alt" content={alt} />
      <meta name="twitter:card" content="summary_large_image" />
    </>
  )
}

type Navigation = { home: string; compare: boolean }

function Links({ home, compare }: Navigation) {
  return (
    <>
      <a href="https://vesseljs.com/start">Documentation</a>
      <a href={home + 'compare/'} aria-current={compare ? 'page' : undefined}>
        Compare
      </a>
      <a href={home + '#start'}>Quick start</a>
    </>
  )
}

export function Header({ home = './', compare = false }: Partial<Navigation>) {
  const { light, toggle } = useContext(Theme)
  const ready = useHydrated()
  const menu = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const element = menu.current!
    const stop = new AbortController()
    const options = { signal: stop.signal }
    function close() {
      element.open = false
    }
    document.addEventListener(
      'click',
      (event) => {
        if (!element.querySelector('summary')?.contains(event.target as Node)) close()
      },
      options,
    )
    document.addEventListener(
      'keydown',
      (event) => {
        if (element.open && event.key === 'Escape') {
          close()
          element.querySelector('summary')?.focus()
        }
      },
      options,
    )
    matchMedia('(max-width: 700px)').addEventListener('change', close, options)
    return () => stop.abort()
  }, [])

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="top">
        <nav aria-label="Main">
          <a href={home} className="logo" aria-label="Vessel demos home">
            <Mark />
            Vessel
          </a>
          <div className="desktopLinks">
            <Links home={home} compare={compare} />
          </div>
          <a className="repo" href={repo}>
            <GitHubIcon />
            GitHub
          </a>
          <button
            className="theme"
            type="button"
            disabled={!ready}
            onClick={toggle}
            aria-keyshortcuts="t"
            aria-label={'Switch to ' + (light ? 'dark' : 'light') + ' mode'}
          >
            <Sun />
            <Moon />
          </button>
          <details
            className="menu"
            ref={menu}
            onBlur={(event) => {
              // WebKit blurs the summary with no next focus target before dispatching a tap.
              // Let the document click handler close the menu once the link has been activated.
              if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget))
                event.currentTarget.open = false
            }}
          >
            <summary aria-label="Menu">
              <Menu />
            </summary>
            <div className="mobileLinks">
              <Links home={home} compare={compare} />
            </div>
          </details>
        </nav>
      </header>
    </>
  )
}
export function Footer({ home = './' }: { home?: string }) {
  return (
    <footer>
      <span className="credit">
        <Mark /> Built with <a href="https://vesseljs.com/">Vessel</a> ·{' '}
        <a href={repo + '/blob/main/LICENSE'}>MIT license</a>
      </span>
      <nav aria-label="Footer">
        <a href={home + 'examples.json'}>Catalog JSON</a>
        <a href={repo + '/blob/main/CONTRIBUTING.md'}>Contribute ↗</a>
      </nav>
    </footer>
  )
}

export function Copy({ command }: { command: string }) {
  const ready = useHydrated()
  const [state, set] = useState('Copy')
  async function copy() {
    try {
      await navigator.clipboard.writeText(command)
      set('Copied')
    } catch {
      set('Select the text')
    }
    setTimeout(() => set('Copy'), 2400)
  }
  return (
    <div className="command">
      <pre>
        <code>{command}</code>
      </pre>
      <button disabled={!ready} onClick={copy} aria-live="polite">
        {state}
      </button>
    </div>
  )
}

export function size(bytes: number | null) {
  if (bytes === null) return 'Pending'
  return bytes ? (bytes / 1024).toFixed(1) + ' KiB' : '0 B'
}
