import { useMemo, useState } from 'react'
import { useHydrated } from 'vessel-react'
import { example, reconcile, usd, type Entry, type Parsed } from '../lib/reconcile'
const limit = 12
export default function Ledger() {
  const ready = useHydrated()
  const [book, setBook] = useState<Entry[]>([])
  const [rows, setRows] = useState<Parsed[]>(() => reconcile(example, []))
  const [file, setFile] = useState('Sample statement')
  const [error, setError] = useState('')
  const [tab, setTab] = useState('All')
  const [page, setPage] = useState(0)
  const [busy, setBusy] = useState(false)
  const valid = useMemo(() => rows.filter((row) => !row.reason), [rows])
  const shown = useMemo(
    () =>
      tab === 'Imported'
        ? book.map((entry, i) => ({ entry, line: i + 1, reason: '' }))
        : tab === 'Flagged'
          ? rows.filter((r) => r.reason)
          : tab === 'Ready'
            ? valid
            : rows,
    [tab, book, rows, valid],
  )
  const total = valid.reduce((n, row) => n + row.entry.cents, 0)
  const balance = book.reduce((n, row) => n + row.cents, 0)
  function switchTab(tab: string) {
    setTab(tab)
    setPage(0)
  }
  function load(text: string, name: string) {
    setFile(name)
    setError('')
    switchTab('All')
    try {
      setRows(reconcile(text, book))
    } catch (error) {
      setRows([])
      setError(error instanceof Error ? error.message : 'Invalid file.')
    }
  }
  async function open(file: File) {
    setBusy(true)
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error('Choose a file under 5 MB.')
      load(await file.text(), file.name)
    } catch (e) {
      setRows([])
      setError(e instanceof Error ? e.message : 'Could not read this file.')
    } finally {
      setBusy(false)
    }
  }
  function commit() {
    setBook([...book, ...valid.map((row) => row.entry)])
    setRows(rows.filter((row) => row.reason))
    switchTab('Imported')
  }
  return (
    <main>
      <title>Tally | Import expenses</title>
      <section className="lead">
        <p className="kicker">Statement review</p>
        <h1>Import expenses</h1>
        <p className="muted">
          Review a CSV before adding it to this tab’s ledger. Your file stays in the browser.
        </p>
      </section>
      <div className="panel upload">
        <div>
          <label className="field">
            Choose a CSV
            <input
              type="file"
              accept=".csv,text/csv"
              disabled={!ready || busy}
              onChange={(e) => {
                const file = e.currentTarget.files?.[0]
                if (file) void open(file)
                e.currentTarget.value = ''
              }}
            />
          </label>
          <p className="fine">Columns in order · ref, date, vendor, amount</p>
        </div>
        <div className="actions">
          <button disabled={!ready || busy} onClick={() => load(example, 'Sample statement')}>
            Load sample
          </button>
          <button className="primary" disabled={!ready || !valid.length || busy} onClick={commit}>
            Import {valid.length} ready rows
          </button>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="numbers" aria-live="polite">
        <div>
          <span>Ready to import</span>
          <b data-testid="total">{usd(total)}</b>
        </div>
        <div>
          <span>Flagged rows</span>
          <b>{rows.length - valid.length}</b>
        </div>
        <div>
          <span>Imported · {book.length} rows</span>
          <b>{usd(balance)}</b>
        </div>
      </div>
      <section className="panel results">
        <div className="split subhead">
          <h2>{tab === 'Imported' ? 'This session' : file}</h2>
          <div className="actions">
            {['All', 'Ready', 'Flagged', 'Imported'].map((t) => (
              <button
                disabled={!ready}
                key={t}
                aria-pressed={tab === t}
                onClick={() => switchTab(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        {shown.length ? (
          <div className="scroller" tabIndex={0} role="region" aria-label="Statement preview">
            <table>
              <thead>
                <tr>
                  <th>Ref</th>
                  <th>Date</th>
                  <th>Vendor</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {shown.slice(page * limit, (page + 1) * limit).map(({ entry, reason, line }) => (
                  <tr key={line}>
                    <td className="mono">{entry.ref || '?'}</td>
                    <td>{entry.date}</td>
                    <td>{entry.vendor}</td>
                    <td>{reason === 'Invalid amount' ? 'N/A' : usd(entry.cents)}</td>
                    <td>
                      <span className={reason ? 'tag warning' : 'tag'}>
                        {reason || (tab === 'Imported' ? 'Imported' : 'Ready')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty">No rows in this view.</p>
        )}
        {shown.length > limit && (
          <div className="split pager">
            <button disabled={!ready || page === 0} onClick={() => setPage(page - 1)}>
              Previous
            </button>
            <span>
              Page {page + 1} of {Math.ceil(shown.length / limit)}
            </span>
            <button
              disabled={!ready || (page + 1) * limit >= shown.length}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </main>
  )
}
