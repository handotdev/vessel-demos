import type { ReactNode } from 'react'
import './shelf.css'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="room">
      <header>
        <a href="/" className="mark">
          <i aria-hidden="true" />
          Dog-ear
        </a>
        <a className="add" href="/recommend">
          Recommend a book +
        </a>
      </header>
      {children}
    </div>
  )
}
