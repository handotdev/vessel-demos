import type { ReactNode } from 'react'
import './base.css'
import './prints.css'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="paper">
      <header>
        <a href="/">
          <span aria-hidden="true">⚭</span> Offset
        </a>
        <span>
          Print archive
          <br />
          Collection 01
        </span>
      </header>
      {children}
      <footer>
        Offset Studio <span>Six vector studies · 50 × 60 cm</span>
      </footer>
    </div>
  )
}
