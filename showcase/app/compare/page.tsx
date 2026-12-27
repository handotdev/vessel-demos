import { Fragment, useState } from 'react'
import { useHydrated, type PageProps } from 'vessel-react'
import { items, version } from '../../lib/data.server'
import { Header, Footer, size, Metadata } from '../../lib/components'
export const prerender = true
export function load() {
  return { items, version }
}
export default function Compare({ data }: PageProps<typeof load>) {
  const ready = useHydrated()
  const [sort, setSort] = useState('size')
  const rows = data.items
    .slice()
    .sort(
      (a, b) =>
        (sort === 'size'
          ? (a.bytes ?? 0) - (b.bytes ?? 0)
          : sort === 'mode'
            ? a.delivery.localeCompare(b.delivery)
            : 0) || a.title.localeCompare(b.title),
    )
  const max = Math.max(1, ...rows.map((item) => item.bytes ?? 0))
  return (
    <div className="wrap">
      <Metadata
        title="Compare initial JavaScript · Vessel demos"
        description="Explore the JavaScript each Vessel example sends on a first visit. Sort by size, project or delivery mode."
        path="compare/"
      />
      <Header home="../" compare />
      <main id="main" className="compare">
        <div className="crumb">
          <a href="../">← All examples</a>
        </div>
        <h1>Initial JavaScript</h1>
        <p>
          Compare the JavaScript a visitor needs on the first visit to each route. A smaller
          download can help on a slow connection. Page speed also depends on the server, images and
          work done in the browser.
        </p>
        <details>
          <summary>How the sizes are calculated</summary>
          <p>
            Each number comes from <code>vessel explain &lt;route&gt; --json</code> after a
            production build or export with Vessel {data.version}. We read{' '}
            <code>build.browser.wireBytesWithGzip</code> for the route shown. The bars are scaled to
            the largest example.
          </p>
          <p>
            HTML, CSS, media, server time, later requests and caching fall outside this measurement.
            The apps do different jobs, so compare the tradeoffs for your use case.
          </p>
          <p>
            To reproduce a result in the repository, run <code>npm run build -- recipe</code> and
            then <code>npm run explain -- recipe</code>. The{' '}
            <a href="../examples.json">catalog JSON</a> includes exact byte counts.
          </p>
        </details>
        <div className="sort">
          <h2>{rows.length} routes</h2>
          <label>
            Sort by{' '}
            <select disabled={!ready} value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="size">Initial JS</option>
              <option value="name">Example</option>
              <option value="mode">Delivery</option>
            </select>
          </label>
        </div>
        <table aria-label="Initial JavaScript by route">
          <thead>
            <tr>
              <th scope="col">Example</th>
              <th scope="col">Delivery</th>
              <th scope="col">
                Initial JS <span>· gzip</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <th scope="row">
                  <a href={'../examples/' + row.id + '/'}>{row.title}</a>
                  <code>
                    {row.route.split('/').map((part, i) => (
                      <Fragment key={i}>
                        {i > 0 && (
                          <>
                            /<wbr />
                          </>
                        )}
                        {part}
                      </Fragment>
                    ))}
                  </code>
                </th>
                <td>{row.delivery}</td>
                <td>
                  <div className="measure">
                    <span className={'meter ' + row.mode}>
                      <i style={{ width: ((row.bytes ?? 0) / max) * 100 + '%' }} />
                    </span>
                    <b title={String(row.bytes) + ' bytes'}>{size(row.bytes)}</b>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </main>
      <Footer home="../" />
    </div>
  )
}
