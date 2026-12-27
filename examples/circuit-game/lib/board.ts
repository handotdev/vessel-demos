// Bits run clockwise from north. A straight tile is 5 or 10.
export const exits = [1, 2, 4, 8] as const
export const width = 4
const delta = [-width, 1, width, -1]
export function turn(tile: number) {
  return ((tile << 1) & 15) | (tile >> 3)
}
export function connected(tiles: number[], start: number) {
  const lit = new Set<number>()
  if (!(tiles[start] & 8)) return lit
  const queue = [start]
  while (queue.length) {
    const here = queue.pop()!
    if (lit.has(here)) continue
    lit.add(here)
    for (const [d, bit] of exits.entries()) {
      if (!(tiles[here] & bit)) continue
      if (d === 1 && here % width === width - 1) continue
      if (d === 3 && here % width === 0) continue
      const next = here + delta[d]
      const incoming = exits[(d + 2) % 4]
      if (tiles[next] & incoming) queue.push(next)
    }
  }
  return lit
}

// Author each puzzle as a path. Derive the solution so the hint button never guesses.
function puzzle(name: string, path: number[], rotations: string) {
  const start = path[0],
    end = path[path.length - 1]
  const solution = [6, 10, 12, 3, 5, 9, 6, 12, 3, 10, 5, 6, 9, 3, 12, 10]
  for (const [i, at] of path.entries()) {
    const from = path[i - 1] ?? at - 1
    const to = path[i + 1] ?? at + 1
    solution[at] = exits[delta.indexOf(from - at)] | exits[delta.indexOf(to - at)]
  }
  const initial = solution.map((tile, i) => {
    for (let n = 0; n < Number(rotations[i]); n++) tile = turn(tile)
    return tile
  })
  return { name, path, start, end, initial, solution }
}
export const boards = [
  puzzle('The bend', [4, 5, 9, 10, 11], '0120012301301201'),
  puzzle('Side track', [8, 9, 5, 4, 0, 1, 2, 6, 10, 11], '0321023111203102'),
  puzzle(
    'Long way home',
    [12, 8, 4, 0, 1, 5, 9, 13, 14, 10, 6, 2, 3, 7, 11, 15],
    '1202301123112311',
  ),
]

export function hint(board: (typeof boards)[number], tiles: number[]) {
  const index = board.path.find((i) => tiles[i] !== board.solution[i])
  if (index === undefined) return null
  let tile = tiles[index],
    turns = 0
  while (tile !== board.solution[index] && turns < 4) {
    tile = turn(tile)
    turns++
  }
  return { index, turns }
}
export function location(i: number) {
  return 'Row ' + (Math.floor(i / width) + 1) + ', column ' + ((i % width) + 1)
}
