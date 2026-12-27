import type { ReactNode } from 'react'
import './base.css'
import './style.css'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="wrap">
      <header className="bar">
        <a className="wordmark" href="/">
          <span className="jar" aria-hidden="true" />
          Larder
        </a>
        <span className="fine">Home pantry</span>
      </header>
      {children}
    </div>
  )
}
