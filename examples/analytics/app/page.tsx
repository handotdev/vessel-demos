import { useState, useRef, useEffect } from 'react'
import { useHydrated } from 'vessel-react'
import type { LoadContext, PageProps } from 'vessel-react'
import { aggregate } from '../lib/stats.server'
import { channels, periods, dollars, conversion, type Report } from '../lib/model'
import { json, message } from '../lib/json'
export function load({ request }: LoadContext) {
  return aggregate(request.url)
}
function Chart({ data, ready }: { data: Report; ready: boolean }) {
  const [index, setIndex] = useState(data.series.length - 1)
  const [metric, setMetric] = useState<'visits' | 'sales'>('visits')
  const max = Math.max(1, ...data.series.map((p) => p[metric])) * 1.06
  const x = (i: number) => (i / (data.series.length - 1)) * 900 + 10
  const y = (i: number) => 215 - (205 * data.series[i][metric]) / max
  const line = data.series
    .map((_, i) => (i ? 'L' : 'M') + x(i).toFixed(2) + ',' + y(i).toFixed(2))
    .join(' ')
  const point = data.series[index]
  return (
    <section className="panel chart">
      <div className="split">
        <h2>{metric === 'visits' ? 'Daily visits' : 'Daily sales'}</h2>
        <div className="actions">
          {(['visits', 'sales'] as const).map((k) => (
            <button
              disabled={!ready}
              key={k}
              aria-pressed={metric === k}
              onClick={() => setMetric(k)}
            >
              {k === 'visits' ? 'Visits' : 'Sales'}
            </button>
          ))}
        </div>
      </div>
      <p className="current">
        <span>{point.label}</span>
        <strong>{metric === 'sales' ? dollars(point.sales) : point.visits + ' visits'}</strong>
      </p>
      <svg
        viewBox="0 0 920 225"
        preserveAspectRatio="none"
        role="img"
        aria-label={'Daily ' + metric + ' over ' + data.period + ' days'}
        onPointerMove={(e) => {
          const bounds = e.currentTarget.getBoundingClientRect()
          setIndex(
            Math.min(
              data.period - 1,
              Math.max(
                0,
                Math.round(
                  ((((e.clientX - bounds.left) / bounds.width) * 920 - 10) / 900) *
                    (data.period - 1),
                ),
              ),
            ),
          )
        }}
      >
        <defs>
          <linearGradient id="fill" x2="0" y2="1">
            <stop stopColor="#4776ef" stopOpacity=".3" />
            <stop offset="1" stopColor="#4776ef" stopOpacity=".015" />
          </linearGradient>
        </defs>
        {[15, 65, 115, 165, 215].map((h) => (
          <path key={h} d={'M10 ' + h + 'h900'} stroke="#e3e8f1" strokeDasharray="6 5" />
        ))}
        <path d={line + ' L910,215 H10 Z'} fill="url(#fill)" />
        <path
          d={line}
          stroke="var(--brand)"
          fill="none"
          strokeWidth="2.5"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        <line
          x1={x(index)}
          x2={x(index)}
          y1={y(index)}
          y2={215}
          stroke="#5c6d88"
          strokeDasharray="5 3"
        />
        <circle
          cx={x(index)}
          cy={y(index)}
          r={6}
          stroke="white"
          strokeWidth="2"
          fill="var(--brand)"
        />
      </svg>
      <div className="dates fine">
        <span>{data.series[0].label}</span>
        <input
          type="range"
          aria-label="Inspect day"
          aria-valuetext={point.label + ' · ' + point[metric]}
          min="0"
          max={data.period - 1}
          disabled={!ready}
          value={index}
          onChange={(e) => setIndex(e.currentTarget.valueAsNumber)}
        />
        <span>{data.series.at(-1)!.label}</span>
      </div>
    </section>
  )
}
function query(days: number, channel: string) {
  return '?' + new URLSearchParams({ days: String(days), channel })
}
export default function Dashboard({ data }: PageProps<typeof load>) {
  const ready = useHydrated()
  const [report, setReport] = useState<Report>(data)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const active = useRef<AbortController | null>(null)
  useEffect(() => () => active.current?.abort(), [])
  async function filter(days: number, channel: string) {
    active.current?.abort()
    const controller = new AbortController()
    active.current = controller
    setBusy(true)
    setError('')
    try {
      const result = await json<Report>('/api/report' + query(days, channel), {
        signal: controller.signal,
      })
      if (!controller.signal.aborted) setReport(result)
    } catch (error) {
      if (!controller.signal.aborted) setError(message(error))
    } finally {
      if (!controller.signal.aborted) setBusy(false)
    }
  }
  const { period, channel, breakdown } = report
  return (
    <main>
      <title>Overview | Pulse</title>
      <div className="split filters">
        <div>
          <p className="kicker">Performance</p>
          <h1>Store overview</h1>
        </div>
        <div className="actions">
          <select
            disabled={!ready}
            aria-label="Channel"
            value={channel}
            onChange={(e) => filter(period, e.currentTarget.value)}
          >
            {channels.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select
            disabled={!ready}
            aria-label="Period"
            value={period}
            onChange={(e) => filter(Number(e.currentTarget.value), channel)}
          >
            {periods.map((n) => (
              <option key={n} value={n}>
                {n} days
              </option>
            ))}
          </select>
          <a className="btn" href={'/report.csv' + query(period, channel)} download>
            Export CSV ↓
          </a>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      <section className="grid stats" aria-live="polite" aria-busy={busy} aria-label="Summary">
        {Object.entries({
          'Gross sales': dollars(report.sales),
          Visits: report.visits.toLocaleString('en-US'),
          Orders: report.orders.toLocaleString('en-US'),
          Conversion: conversion(report.orders, report.visits),
        }).map(([title, value]) => (
          <div key={title} className="panel metric">
            <span>{title}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </section>
      <div className="summary" data-period={period} data-channel={channel}>
        <Chart ready={ready} data={report} key={query(period, channel)} />
        <aside className="panel sources">
          <h2>Traffic sources</h2>
          <p className="fine">
            {period} days · {channel}
          </p>
          {breakdown.map((g) => (
            <div className="channel" key={g.source}>
              <div className="split">
                <strong>{g.source}</strong>
                <span>{g.visits.toLocaleString('en-US')}</span>
              </div>
              <div className="track">
                <span
                  style={{ width: (report.visits ? (100 * g.visits) / report.visits : 0) + '%' }}
                />
              </div>
              <p className="fine">
                {g.orders} orders · {dollars(g.sales)}
              </p>
            </div>
          ))}
        </aside>
      </div>
      <details className="panel table">
        <summary>View daily figures</summary>
        <div className="scroller">
          <table>
            <thead>
              <tr>
                <th>Day</th>
                <th>Visits</th>
                <th>Orders</th>
                <th>Sales</th>
              </tr>
            </thead>
            <tbody>
              {report.series.map((p) => (
                <tr key={p.day}>
                  <td>{p.label}</td>
                  <td>{p.visits}</td>
                  <td>{p.orders}</td>
                  <td>{dollars(p.sales)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </main>
  )
}
