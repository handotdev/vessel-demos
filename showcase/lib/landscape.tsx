import { useContext, useEffect, useRef } from 'react'
import { Theme } from './theme'
import { river } from './river'

export function Landscape() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { light } = useContext(Theme)

  useEffect(() => {
    const element = canvas.current!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const start = performance.now()
    let frame = 0
    let previous = 0
    let visible = false
    let draw: ReturnType<typeof river>

    // A short intro settles into a still illustration. Never loop behind the catalog.
    function animate(now: number) {
      const elapsed = now - start
      if (!visible || motion.matches || document.hidden || elapsed >= 4200) return
      if (now - previous >= 1000 / 30 - 1) {
        previous = now
        draw?.(5600 + elapsed)
      }
      frame = requestAnimationFrame(animate)
    }
    function refresh() {
      cancelAnimationFrame(frame)
      if (document.hidden || !element.clientWidth || !element.clientHeight) return
      draw = river(element, light)
      draw?.(5600)
      if (draw && !motion.matches && visible) frame = requestAnimationFrame(animate)
    }
    const resize = new ResizeObserver(refresh)
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      cancelAnimationFrame(frame)
      if (visible && draw && !motion.matches) frame = requestAnimationFrame(animate)
    })
    resize.observe(element)
    visibility.observe(element)
    motion.addEventListener('change', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      visibility.disconnect()
      motion.removeEventListener('change', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [light])

  return <canvas ref={canvas} className="river" aria-hidden="true" />
}
