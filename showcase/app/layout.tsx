import { useLayoutEffect, useState, type ReactNode } from 'react'
import { Theme } from '../lib/theme'
import './site.css'

// Read the preference before the first paint, including on direct visits to a guide.
const beforePaint = `try {
  if (localStorage.getItem("vessel-demos-theme") === "dark")
    document.documentElement.classList.add("dark")
} catch {}`

export default function Layout({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(false)
  function toggle() {
    const next = document.documentElement.classList.toggle('dark')
    setDark(next)
    try {
      localStorage.setItem('vessel-demos-theme', next ? 'dark' : 'light')
    } catch {
      // Private browsing can disable storage. The current page still works.
    }
  }

  useLayoutEffect(() => {
    setDark(document.documentElement.classList.contains('dark'))
    function shortcut(event: KeyboardEvent) {
      if (
        event.key !== 't' ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey ||
        event.repeat ||
        event.isComposing
      )
        return
      if (
        event.target instanceof Element &&
        event.target.closest('input, select, textarea, [contenteditable]')
      )
        return
      toggle()
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  return (
    <Theme.Provider value={{ dark, toggle }}>
      <script>{beforePaint}</script>
      {children}
    </Theme.Provider>
  )
}
