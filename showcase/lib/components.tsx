import { useState } from 'react'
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

export function Header({ home = './', compare = false }: { home?: string; compare?: boolean }) {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="top">
        <a href={home} className="logo">
          <img alt="Vessel" src={home + 'vessel.svg'} width="113" height="40" />
          <span>Demos</span>
        </a>
        <nav aria-label="Main">
          <a href={home + 'compare/'} aria-current={compare ? 'page' : undefined}>
            Compare
          </a>
          <a className="getting" href={home + '#start'}>
            Quick start
          </a>
          <a className="docs" href="https://vesseljs.com/">
            Vessel docs <span aria-hidden="true">↗</span>
          </a>
          <a className="repo" href={repo}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 20 20"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M6 4L1 10l5 6M14 4l5 6-5 6M12 2L8 18" />
            </svg>
            GitHub
          </a>
        </nav>
      </header>
    </>
  )
}
export function Footer({ home = './' }: { home?: string }) {
  return (
    <footer>
      <span>
        Built with <a href="https://vesseljs.com/">Vessel</a> ·{' '}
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
