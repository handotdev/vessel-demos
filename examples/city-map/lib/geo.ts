export const kinds = ['Cafés', 'Libraries', 'Parks', 'Galleries'] as const
export type Kind = (typeof kinds)[number]
export type Place = { id: number; name: string; x: number; y: number; kind: Kind; area: string }
export type View = { x: number; y: number; zoom: number }
export const start: View = { x: 500, y: 325, zoom: 1 }
export function clamp(view: View) {
  const zoom = Math.min(5, Math.max(1, view.zoom)),
    w = 500 / zoom,
    h = 325 / zoom
  return {
    zoom,
    x: Math.max(w, Math.min(1000 - w, view.x)),
    y: Math.max(h, Math.min(650 - h, view.y)),
  }
}
export function box(view: View) {
  const { x, y, zoom } = clamp(view)
  return [x - 500 / zoom, y - 325 / zoom, 1000 / zoom, 650 / zoom].join(' ')
}
export const river = (x: number) => 320 + 62 * Math.sin(x / 145) - 0.065 * (x - 500)
