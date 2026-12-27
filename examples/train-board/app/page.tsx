import { Suspense, use } from 'react'
import { setTimeout as wait } from 'node:timers/promises'
import type { LoadContext, PageProps } from 'vessel-react'
import './board.css'

export const stream = true

// Keep the cheap, critical read on the first response.
const services = [
  { time: '08:04', to: 'Eastport', line: 'Coastal', via: 'via Willow Bay', status: 'Boarding' },
  { time: '08:12', to: 'Meadow Park', line: 'Vale', via: 'all stations', status: 'On time' },
  { time: '08:18', to: 'North Quay', line: 'Harbour', via: 'via Lands End', status: '8 min late' },
  { time: '08:30', to: 'Airport T2', line: 'Express', via: 'direct', status: 'On time' },
  { time: '08:45', to: 'West Hill', line: 'Vale', via: 'via Clay Street', status: 'On time' },
  { time: '08:58', to: 'Orchard', line: 'Local', via: 'all stations', status: 'On time' },
]

async function assignments(disrupted: boolean, signal: AbortSignal) {
  // A slow station feed. Preserve cancellation when replacing this with fetch.
  await wait(900, undefined, { signal })
  return disrupted ? null : ['3A', '7', '12', '2B', '7', '6']
}

export function load({ request }: LoadContext) {
  const disrupted = new URL(request.url).searchParams.get('feed') === 'down'
  // Leave this promise at the top level. Awaiting it would hold back the whole board.
  return { services, disrupted, platforms: assignments(disrupted, request.signal) }
}

function Platform({
  platforms,
  index,
}: {
  platforms: ReturnType<typeof assignments>
  index: number
}) {
  const numbers = use(platforms)
  return numbers ? <b className="number">{numbers[index]}</b> : <span>Ask staff</span>
}

function Feed({ platforms }: { platforms: ReturnType<typeof assignments> }) {
  return use(platforms) ? (
    <span>Platforms confirmed</span>
  ) : (
    <span>
      Platform feed offline. <a href="/">Retry feed</a>
    </span>
  )
}

export default function Board({ data }: PageProps<typeof load>) {
  return (
    <main>
      <title>Departures | Meridian</title>
      <header>
        <div className="brand">
          <i aria-hidden="true" />
          Meridian
        </div>
        <span>Sample timetable</span>
      </header>
      <div className="station">
        <div>
          <p>Central Station</p>
          <h1>Departures</h1>
        </div>
        <div className="clock">
          <span>Local time</span>
          <strong>08:00</strong>
        </div>
      </div>
      <table aria-label="Next departures">
        <thead>
          <tr>
            <th scope="col">Time</th>
            <th scope="col">Destination</th>
            <th scope="col" className="line">
              Line
            </th>
            <th scope="col">Status</th>
            <th scope="col">Plat.</th>
          </tr>
        </thead>
        <tbody>
          {data.services.map((train, i) => (
            <tr key={train.time}>
              <th scope="row">{train.time}</th>
              <td>
                {train.to}
                <small>{train.via}</small>
              </td>
              <td className="line">{train.line}</td>
              <td>
                <span data-state={train.status}>{train.status}</span>
              </td>
              <td>
                <Suspense
                  fallback={
                    <span aria-label="Loading" className="pending">
                      ···
                    </span>
                  }
                >
                  <Platform index={i} platforms={data.platforms} />
                </Suspense>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <footer>
        <div role="status">
          <Suspense fallback="Receiving platforms…">
            <Feed platforms={data.platforms} />
          </Suspense>
        </div>
        {!data.disrupted && <a href="/?feed=down">Simulate disruption ↗</a>}
      </footer>
    </main>
  )
}
