import type { ReactNode } from 'react'
import './museum.css'
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="hall">
      <header>
        <a href="/">
          Forma<span aria-hidden="true">◒</span>
        </a>
        <span>
          Design collection
          <br />
          <span lang="es">Colección de diseño</span>
        </span>
      </header>
      {children}
    </div>
  )
}
