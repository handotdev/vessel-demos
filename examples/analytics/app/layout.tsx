import type { ReactNode } from 'react'
import './base.css'
import './style.css'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="wrap">
      <header className="bar">
        <a className="wordmark" href="/">
          <span className="signal" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          Pulse
        </a>
        <span className="fine">Store analytics / Q3 2026</span>
      </header>
      {children}
    </div>
  )
}
