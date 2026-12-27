import type { ReactNode } from 'react'
import './base.css'
import './style.css'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="wrap">
      <header className="bar">
        <a className="wordmark" href="/">
          <span className="sun" aria-hidden="true" />
          Daylight
        </a>
        <span className="fine">Shared inbox · Local demo</span>
      </header>
      {children}
    </div>
  )
}
