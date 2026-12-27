import { useState } from 'react'
import { useHydrated, type LoadContext, type PageProps } from 'vessel-react'
import { readGuide } from '../../../lib/guide.server'
import { items, version } from '../../../lib/data.server'
import { Header, Footer, Copy, size, Metadata } from '../../../lib/components'
import '../../site.css'

export const prerender = true
export function generateStaticParams() {
  return items.map(({ id }) => ({ id }))
}
export function load({ params }: LoadContext<'id'>) {
  const current = items.find((item) => item.id === params.id)
  if (!current) throw new Response('Example missing', { status: 404 })
  const next = items
    .filter((item) => item.id !== current.id && item.category === current.category)
    .slice(0, 2)
  return { current, version, next, guide: readGuide(process.cwd() + '/..', current.id) }
}

const home = '../../'
const about = {
  html: 'Vessel renders the whole page to HTML. Links and native forms work with JavaScript disabled.',
  islands: 'Vessel sends React for one interactive widget. The surrounding document stays HTML.',
  full: 'Vessel renders the page on the server. React then takes over the interactive view in the browser.',
}

export default function Example({ data }: PageProps<typeof load>) {
  const ready = useHydrated()
  const [phone, setPhone] = useState(false)
  const demo = data.current
  const production = demo.id === 'offline-pantry'
  return (
    <div className="wrap">
      <Metadata
        title={demo.title + ' · Vessel demos'}
        description={demo.summary}
        path={'examples/' + demo.id + '/'}
        screenshot={'previews/' + demo.id + '.jpg'}
        alt={demo.name + ' on desktop'}
      />
      <Header home={home} />
      <main id="main">
        <div className="crumb">
          <a href={home}>← All examples</a>
          <span>/</span>
          <a href={home + '?category=' + demo.category}>{demo.category}</a>
        </div>
        <div className="detail">
          <div className="pitch">
            <div className="eyebrow">
              <i style={{ backgroundColor: demo.color }} />
              {demo.name} · {demo.level}
            </div>
            <h1>{demo.title}</h1>
            <p>{demo.summary}</p>
            <div className="topics">
              {demo.tags.map((tag) => (
                <a key={tag} href={home + '?q=' + encodeURIComponent(tag)}>
                  {tag}
                </a>
              ))}
            </div>
            <div className="actions">
              {demo.live && (
                <a className="btn primary" href={home + demo.tryPath}>
                  Open live demo ↗
                </a>
              )}
              <a
                className={'btn' + (demo.live ? '' : ' primary')}
                href={home + 'download/' + demo.id + '.zip'}
                download
              >
                Download ZIP ↓
              </a>
              <a className="btn subtle" href={demo.source}>
                Source &amp; guide ↗
              </a>
            </div>
            <p className="fine">
              {demo.live
                ? 'The live demo runs on GitHub Pages.'
                : 'Run this example locally to use its server.'}{' '}
              No API keys required.
            </p>
          </div>
          <div className="preview">
            <div className="switch">
              <span>Preview</span>
              <div role="group" aria-label="Screenshot size">
                <button disabled={!ready} aria-pressed={!phone} onClick={() => setPhone(false)}>
                  Desktop
                </button>
                <button disabled={!ready} aria-pressed={phone} onClick={() => setPhone(true)}>
                  Phone
                </button>
              </div>
            </div>
            <div className={'stage' + (phone ? ' phone' : '')}>
              <img
                src={home + 'previews/' + demo.id + (phone ? '-mobile' : '') + '.jpg'}
                width={phone ? 390 : 1440}
                height={phone ? 844 : 960}
                alt={demo.name + ' on ' + (phone ? 'a phone' : 'desktop')}
              />
            </div>
          </div>
        </div>
        <div className="guide">
          <section>
            <h2>Try this</h2>
            <p>{demo.task}</p>
            <h3>Run the download</h3>
            <p>
              Unzip the project and open the extracted folder in your terminal. Use Node.js 24 with
              npm 10 or newer.
            </p>
            <Copy
              command={production ? 'npm ci\nnpm run build\nnpm start' : 'npm ci\nnpm run dev'}
            />
            <p className="fine">
              From a clone of this repository, run{' '}
              <code>
                {production
                  ? 'npm run build -- ' + demo.id + ' && npm start -- ' + demo.id
                  : 'npm run dev -- ' + demo.id}
              </code>{' '}
              after installing dependencies.
            </p>
          </section>
          <section>
            <h2>How the page loads</h2>
            <div className="facts">
              <span>{demo.delivery}</span>
              <span title={(demo.bytes ?? 0) + ' bytes'}>{size(demo.bytes)} initial JS</span>
            </div>
            <p>{about[demo.mode]}</p>
            <p className="fine">
              Vessel {data.version} · <code>{demo.route}</code> · gzip estimate from the production
              build. Excludes HTML, styles, images and later requests.
            </p>
            <a className="textLink" href={home + 'compare/'}>
              Compare all examples →
            </a>
          </section>
        </div>
        <section className="walk">
          <h2>Read the code</h2>
          {data.guide.steps.map((step, index) => (
            <article className="chapter" key={step.title}>
              <div>
                <span className="part">Step {index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                <a href={step.url} className="source">
                  {step.file} · L{step.number} ↗
                </a>
              </div>
              <pre tabIndex={0} aria-label={'Code for ' + step.title}>
                <code>{step.snippet}</code>
              </pre>
            </article>
          ))}
          <div className="exercise">
            <section>
              <h3>Make it yours</h3>
              <p>{data.guide.change}</p>
            </section>
            <section>
              <h3>Before you ship</h3>
              <p>{data.guide.limit}</p>
            </section>
          </div>
        </section>
        <section className="related">
          <h2>More in {demo.category.toLowerCase()}</h2>
          {data.next.map((item) => (
            <a href={'../' + item.id + '/'} key={item.id}>
              <img
                loading="lazy"
                width="90"
                height="60"
                src={home + 'previews/' + item.id + '.jpg'}
                alt=""
              />
              {item.title} ↗
            </a>
          ))}
        </section>
      </main>
      <Footer home={home} />
    </div>
  )
}
