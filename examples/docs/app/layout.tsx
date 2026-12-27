import type { ReactNode } from 'react'
import './base.css'
import './style.css'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="wrap">
      <header className="bar">
        <a className="wordmark" href="/">
          <span className="wave" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
          Relay
        </a>
        <nav className="row">
          <a href="/">Guides</a>
          <a href="/feed.xml">RSS feed</a>
          <span className="version">v2.0</span>
        </nav>
      </header>
      {children}
    </div>
  )
}
