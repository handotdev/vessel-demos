import type { ReactNode } from 'react'
import './base.css'
import './style.css'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="wrap">
      <header className="bar">
        <a className="wordmark" href="/">
          <span className="compass" aria-hidden="true">
            ↗
          </span>
          Scout
        </a>
        <span className="tag">Local answers</span>
      </header>
      {children}
    </div>
  )
}
