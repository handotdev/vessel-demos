import type { ReactNode } from 'react'
import './base.css'
import './style.css'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="wrap">
      <header className="bar">
        <a className="wordmark" href="./">
          <span className="rose" aria-hidden="true" />
          Common Ground
        </a>
        <span className="fine">Map of New Vale · Fictional city</span>
      </header>
      {children}
    </div>
  )
}
