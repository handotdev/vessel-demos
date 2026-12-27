import { useLayoutEffect, useState, type ReactNode } from 'react'
import { Theme } from '../lib/theme'
import './site.css'

// Read the preference before the first paint, including on direct visits to a guide.
const beforePaint = `try {
  if (localStorage.getItem("vessel-demos-theme") === "light")
    document.documentElement.classList.add("light")
} catch {}`

export default function Layout({ children }: { children: ReactNode }) {
  const [light, setLight] = useState(false)
  function toggle() {
    const next = document.documentElement.classList.toggle('light')
    setLight(next)
    try {
      localStorage.setItem('vessel-demos-theme', next ? 'light' : 'dark')
    } catch {
      // Private browsing can disable storage. The current page still works.
    }
  }

  useLayoutEffect(() => {
    setLight(document.documentElement.classList.contains('light'))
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
    <Theme.Provider value={{ light, toggle }}>
      <script>{beforePaint}</script>
      {children}
    </Theme.Provider>
  )
}
