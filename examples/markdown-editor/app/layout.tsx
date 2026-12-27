import type { ReactNode } from 'react'
import './base.css'
import './style.css'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="wrap">
      <header className="bar">
        <a className="wordmark" href="/">
          <span className="pageIcon" aria-hidden="true" />
          Folio
        </a>
        <span className="fine">Notebook / Shared draft</span>
      </header>
      {children}
    </div>
  )
}
