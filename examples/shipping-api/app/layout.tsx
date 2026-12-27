import type { ReactNode } from 'react'
import './base.css'
import './style.css'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="wrap">
      <header className="bar">
        <a className="wordmark" href="/">
          <span className="mark" aria-hidden="true">
            ↗
          </span>
          Waybill
        </a>
        <span className="tag">API sandbox</span>
      </header>
      {children}
    </div>
  )
}
