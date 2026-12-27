import type { LoadContext, PageProps } from 'vessel-react'
import { role } from '../../../lib/directory.server'
export const cache = { seconds: 60 }
export function load({ request, params }: LoadContext<'id'>) {
  return role(params.id, request.url)
}
export default function Role({ data }: PageProps<typeof load>) {
  return (
    <main>
      <title>{data.title + ' at ' + data.company}</title>
      <div className="lead">
        <a href={data.back}>← Back to results</a>
        <p className="kicker">
          {data.company} / {data.scope}
        </p>
        <h1>{data.title}</h1>
        <div className="row">
          <span>{data.city}</span>
          <span>{data.term}</span>
          <span>{data.range} USD annualized</span>
        </div>
      </div>
      <div className="panel pad stack">
        <h2>About the team</h2>
        <p>
          Join the {data.scope} group at {data.company}. You will work in a small studio with a
          researcher and two engineers, from early prototypes through release.
        </p>
        <h2>How we work</h2>
        <p>
          Every Monday starts with a show and tell. The rest of the week is split between project
          work and short customer interviews.
        </p>
        <p className="fine">Listing {data.id} · Fictional role for the directory demo</p>
      </div>
    </main>
  )
}
