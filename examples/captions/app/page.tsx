import type { LoadContext, MultipartActionContext, PageProps } from 'vessel-react'
import { review } from '../lib/check'
import './style.css'

export const multipart = true
export function load({ request }: LoadContext) {
  // This query is a display hint only. No file content or filename goes in the URL.
  const count = new URL(request.url).searchParams.get('checked')
  return { count: count && /^[1-9]\d{0,3}$/.test(count) ? Number(count) : 0 }
}
export async function action({ formData, headers }: MultipartActionContext) {
  const result = await review(formData)
  if (result.error) return { error: result.error }
  headers.set('location', '/?checked=' + result.count)
}

export default function Screening({ data, actionData }: PageProps<typeof load, typeof action>) {
  return (
    <main>
      <title>Subtitle check | Subtext</title>
      <header>
        <b>
          <i aria-hidden="true">CC</i> Subtext
        </b>
        <span>Screening room / 01</span>
      </header>
      <div className="grid">
        <section>
          <h1>
            Check your
            <br />
            subtitles<span>.</span>
          </h1>
          <p>Spot overlapping cues, missing text and timing errors in a single WebVTT track.</p>
          <form method="post" encType="multipart/form-data">
            <label>
              Subtitle file{' '}
              <input
                required
                name="track"
                type="file"
                accept=".vtt,text/vtt"
                aria-describedby="limits"
              />
            </label>
            <p id="limits">
              UTF-8 · .vtt · up to 64 KiB
              <br />
              The server reads the file in memory and discards it.
            </p>
            <button>
              Check timings <span aria-hidden="true">↗</span>
            </button>
          </form>
          {actionData ? (
            <p className="error" role="alert">
              {actionData.error}
            </p>
          ) : (
            data.count > 0 && (
              <p role="status">No timing issues found. Cues checked: {data.count}</p>
            )
          )}
        </section>
        <aside>
          <div className="screen" aria-hidden="true">
            <span>00:00:03.250</span>
            <div className="moon" />
            <div className="sea" />
            <blockquote>We had the river to ourselves.</blockquote>
          </div>
          <div className="timeline" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <h2>Try a tricky cut</h2>
          <p>
            The sample has two cues on screen at once. Download it, upload it here and follow the
            suggested fix.
          </p>
          <a href="/sample.vtt" download>
            Download sample.vtt ↓
          </a>
        </aside>
      </div>
      <details>
        <summary>Which files work here?</summary>
        <p>
          Start with WEBVTT and a blank line. Each block needs a timing line, then text. Separate
          blocks with an empty line. This checker expects a single track with no overlapping cues,
          identifiers, notes or settings.
        </p>
        <pre>00:01.000 --&gt; 00:03.000{'\n'}Lights up.</pre>
      </details>
    </main>
  )
}
