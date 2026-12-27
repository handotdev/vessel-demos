import type { ReactNode } from 'react'
import './base.css'
import './style.css'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="wrap">
      <header className="bar">
        <a className="wordmark" href="/">
          <span className="peak" aria-hidden="true" />
          Highline
        </a>
        <a href="/">Trail index ↗</a>
      </header>
      {children}
    </div>
  )
}
