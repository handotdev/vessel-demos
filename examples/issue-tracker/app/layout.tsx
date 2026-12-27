import type { ReactNode } from 'react'
import './base.css'
import './style.css'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="wrap">
      <header className="bar">
        <a className="wordmark" href="/">
          <span className="strands" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          Threadline
        </a>
        <nav className="actions" aria-label="Projects">
          <a href="/?team=Orbit">Orbit</a>
          <a href="/?team=Prism">Prism</a>
        </nav>
      </header>
      {children}
    </div>
  )
}
