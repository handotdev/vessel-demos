export const colors = ['#1d302e', '#fa603d', '#f1ae32', '#4772bb', '#f2dfaf', '#fef8eb', '#25796c']
export const forms = ['Circle', 'Block', 'Arch', 'Triangle'] as const
export type Shape = {
  id: number
  kind: (typeof forms)[number]
  x: number
  y: number
  w: number
  h: number
  fill: string
}
export type Board = { past: Shape[][]; present: Shape[]; future: Shape[][] }
export const initial: Shape[] = [
  { id: 1, kind: 'Block', x: 0, y: 0, w: 900, h: 600, fill: colors[4] },
  { id: 2, kind: 'Circle', x: 482, y: 38, w: 335, h: 335, fill: colors[1] },
  { id: 3, kind: 'Arch', x: 68, y: 72, w: 312, h: 480, fill: colors[0] },
  { id: 4, kind: 'Arch', x: 131, y: 154, w: 188, h: 398, fill: colors[4] },
  { id: 5, kind: 'Block', x: 49, y: 482, w: 804, h: 70, fill: colors[6] },
  { id: 6, kind: 'Triangle', x: 236, y: 190, w: 411, h: 292, fill: colors[3] },
  { id: 7, kind: 'Triangle', x: 352, y: 190, w: 185, h: 292, fill: colors[5] },
  { id: 8, kind: 'Circle', x: 106, y: 312, w: 169, h: 169, fill: colors[2] },
  { id: 9, kind: 'Block', x: 684, y: 343, w: 24, h: 139, fill: colors[0] },
  { id: 10, kind: 'Block', x: 729, y: 308, w: 24, h: 174, fill: colors[0] },
  { id: 11, kind: 'Block', x: 774, y: 273, w: 24, h: 209, fill: colors[0] },
]
export const begin = (): Board => ({ past: [], present: initial, future: [] })
export function record(board: Board, next: Shape[]): Board {
  if (board.present === next) return board
  return { past: [...board.past.slice(-49), board.present], present: next, future: [] }
}
export function undo(board: Board): Board {
  const step = board.past.at(-1)
  return step
    ? { past: board.past.slice(0, -1), present: step, future: [board.present, ...board.future] }
    : board
}
export function redo(board: Board): Board {
  const step = board.future[0]
  return step
    ? { past: [...board.past, board.present], present: step, future: board.future.slice(1) }
    : board
}
export function place(s: Shape, x: number, y: number) {
  return {
    ...s,
    x: Math.round(Math.min(900 - s.w, Math.max(0, x))),
    y: Math.round(Math.min(600 - s.h, Math.max(0, y))),
  }
}
export function d({ kind, w, h }: Shape) {
  const a = w / 2,
    b = h / 2
  if (kind === 'Circle') return `M0 ${b}a${a} ${b} 0 1 0 ${w} 0a${a} ${b} 0 1 0 -${w} 0Z`
  if (kind === 'Arch') return `M0 ${h}V${a}a${a} ${a} 0 0 1 ${w} 0V${h}Z`
  if (kind === 'Triangle') return `M0 ${h}L${a} 0L${w} ${h}Z`
  return `M0 0H${w}V${h}H0Z`
}
export function svg(shapes: Shape[]) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600">' +
    shapes
      .map((s) => `<path fill="${s.fill}" transform="translate(${s.x} ${s.y})" d="${d(s)}"/>`)
      .join('') +
    '</svg>'
  )
}
