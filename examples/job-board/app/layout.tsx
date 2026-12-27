import type { ReactNode } from 'react'
import './base.css'
import './style.css'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="wrap">
      <header className="bar">
        <a className="wordmark" href="/">
          <span className="stamp" aria-hidden="true" />
          Studio List
        </a>
        <a href="/?city=Remote">Remote openings ↗</a>
      </header>
      {children}
    </div>
  )
}
