import { useState } from 'react'
import { useHydrated } from 'vessel-react'
import { boards, connected, exits, hint, location, turn } from '../lib/board'
import styles from './game.module.css'

export const prerender = true

function Track({ tile }: { tile: number }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      {exits.map((bit, i) =>
        tile & bit ? (
          <path
            key={bit}
            d="M50 50V0"
            transform={'rotate(' + i * 90 + ' 50 50)'}
            stroke="currentColor"
            strokeWidth="16"
            strokeLinecap="round"
          />
        ) : null,
      )}
      <circle cx="50" cy="50" r="12" fill="currentColor" />
      <circle cx="50" cy="50" r="4" fill="#152925" />
    </svg>
  )
}

export default function Switchyard() {
  const ready = useHydrated()
  const [level, setLevel] = useState(0)
  const [tiles, setTiles] = useState(boards[0].initial)
  const [moves, setMoves] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const board = boards[level]
  const lit = connected(tiles, board.start)
  const solved = lit.has(board.end) && Boolean(tiles[board.end] & 2)
  const clue = showHint && !solved ? hint(board, tiles) : null
  function rotate(index: number) {
    setTiles((current) => current.map((tile, i) => (i === index ? turn(tile) : tile)))
    setMoves((n) => n + 1)
    setShowHint(false)
  }
  function reset(next: number) {
    setLevel(next)
    setTiles(boards[next].initial)
    setMoves(0)
    setShowHint(false)
  }
  return (
    <main className={styles.shell}>
      <title>Switchyard | A circuit puzzle</title>
      <header className={styles.header}>
        <span>
          <i aria-hidden="true">✳</i> Switchyard
        </span>
        <small>
          PUZZLE {level + 1} / {boards.length}
        </small>
      </header>
      <div className={styles.play}>
        <div className={styles.info}>
          <p className={styles.label}>Circuit 0{level + 1}</p>
          <h1>{board.name}</h1>
          <p>
            Connect IN to OUT. Turn a tile clockwise with a click, tap or the space bar. Powered
            tracks light up.
          </p>
          <div className={styles.controls}>
            <button disabled={!ready} onClick={() => reset(level)}>
              Reset
            </button>
            {solved ? (
              <button className={styles.next} onClick={() => reset((level + 1) % boards.length)}>
                {level === boards.length - 1 ? 'Play again' : 'Next puzzle'}
              </button>
            ) : (
              <button disabled={!ready} onClick={() => setShowHint(!showHint)}>
                {showHint ? 'Hide hint' : 'Get hint'}
              </button>
            )}
          </div>
          <div role="status" className={styles.status}>
            {solved
              ? 'Connected in ' + moves + ' moves!'
              : clue
                ? location(clue.index) +
                  ' · ' +
                  clue.turns +
                  (clue.turns === 1 ? ' turn' : ' turns')
                : moves + (moves === 1 ? ' move · ' : ' moves · ') + lit.size + ' powered'}
          </div>
        </div>
        <div role="group" aria-label="Four by four circuit" className={styles.board}>
          {tiles.map((tile, i) => {
            const ports = exits
              .flatMap((bit, d) => (tile & bit ? ['north', 'east', 'south', 'west'][d] : []))
              .join(' to ')
            const label = [
              i === board.start ? 'IN' : i === board.end ? 'OUT' : '',
              location(i),
              ports,
              lit.has(i) ? 'powered' : 'unpowered',
            ]
              .filter(Boolean)
              .join(', ')
            return (
              <button
                key={i}
                className={styles.tile}
                aria-label={label}
                disabled={!ready || solved}
                onClick={() => rotate(i)}
                data-live={lit.has(i)}
                data-hint={clue?.index === i}
              >
                <Track tile={tile} />
                {i === board.start && <span className={styles.input}>IN</span>}
                {i === board.end && (
                  <span className={styles.output} data-won={solved}>
                    OUT
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
      <noscript>Enable JavaScript to rotate the tracks.</noscript>
    </main>
  )
}
