import type { ReactNode } from 'react'
import './base.css'
import './style.css'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="wrap">
      <header className="bar">
        <a className="wordmark" href="/">
          <span className="wheel" aria-hidden="true" />
          Wheelhouse
        </a>
        <span className="fine">Pottery studio · Open sessions</span>
      </header>
      {children}
    </div>
  )
}
