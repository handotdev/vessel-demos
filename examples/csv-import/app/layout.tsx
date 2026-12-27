import type { ReactNode } from 'react'
import './base.css'
import './style.css'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="wrap">
      <header className="bar">
        <a className="wordmark" href="./">
          <span className="tally" aria-hidden="true">
            Ⅳ
          </span>
          Tally
        </a>
        <span className="fine">Expenses · USD</span>
      </header>
      {children}
    </div>
  )
}
