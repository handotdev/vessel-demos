import type { ReactNode } from 'react'
import './base.css'
import './style.css'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="wrap">
      <header className="bar">
        <a className="wordmark" href="./">
          <span className="cut" aria-hidden="true" />
          Cutout
        </a>
        <span className="mono small">Untitled print / 900 × 600</span>
      </header>
      {children}
    </div>
  )
}
