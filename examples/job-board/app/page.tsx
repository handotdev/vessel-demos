import type { LoadContext, PageProps } from 'vessel-react'
import { findJobs } from '../lib/directory.server'
export const cache = { seconds: 60 }
export function load({ request }: LoadContext) {
  return findJobs(request.url)
}
export default function Directory({ data }: PageProps<typeof load>) {
  return (
    <main data-batch={data.batch}>
      <title>Open roles | Studio List</title>
      <div className="lead">
        <p className="kicker">Work in design and technology</p>
        <h1>
          Find your next studio<span>.</span>
        </h1>
      </div>
      <form method="get" className="finder">
        <label className="field">
          Role or studio
          <input
            name="q"
            type="search"
            maxLength={80}
            defaultValue={data.q}
            placeholder="e.g. designer or Grove"
          />
        </label>
        <label className="field">
          Location
          <select name="city" defaultValue={data.city}>
            <option value="">All locations</option>
            {data.cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Sort by
          <select name="sort" defaultValue={data.order}>
            <option value="recent">Newest</option>
            <option value="pay">Highest pay</option>
          </select>
        </label>
        <button className="primary">Search jobs</button>
      </form>
      <div className="split results">
        <strong data-testid="count">{data.count} openings</strong>
        <a href="/">Clear filters</a>
      </div>
      <div className="list">
        {data.rows.map((job) => (
          <a href={job.link} className="posting" key={job.id}>
            <span className={'avatar ' + job.tone} aria-hidden="true">
              {job.initial}
            </span>
            <div>
              <h2>{job.title}</h2>
              <p className="muted">
                {job.company} · {job.scope}
              </p>
            </div>
            <span className="city">{job.city}</span>
            <span className="term">{job.term}</span>
            <span className="pay">{job.range}</span>
            <span aria-hidden="true">↗</span>
          </a>
        ))}
      </div>
      {data.count === 0 && (
        <div className="empty">
          <h2>No openings found</h2>
          <p>Try a shorter search or remove a filter.</p>
        </div>
      )}
      <nav className="row paging" aria-label="Results">
        {data.prev && (
          <a className="btn" href={data.prev}>
            Previous
          </a>
        )}
        <span>
          Page {data.page} of {data.pages}
        </span>
        {data.next && (
          <a className="btn" href={data.next}>
            Next
          </a>
        )}
      </nav>
    </main>
  )
}
