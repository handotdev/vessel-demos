import type { ActionContext, PageProps } from 'vessel-react'
import { recommend } from '../../lib/shelf.server'

export function load() {
  return {}
}
export function action({ formData, headers }: ActionContext) {
  if (['title', 'author', 'note'].some((key) => formData.getAll(key).length !== 1))
    return { error: 'Send each field once.' }
  const result = recommend(Object.fromEntries(formData))
  if (result.error) return { error: result.error }
  // Successful page actions clear Vessel's shared loader cache automatically.
  headers.set('location', '/')
}

export default function Recommend({ actionData }: PageProps<typeof load, typeof action>) {
  return (
    <main className="form">
      <title>Recommend a book | Dog-ear</title>
      <a href="/">← The club shelf</a>
      <h1>Pass it on</h1>
      <p>
        Share a favourite with the group. Your note is visible to everyone with access to this demo.
      </p>
      {actionData && <p role="alert">{actionData.error}</p>}
      <form method="post">
        <label>
          Title
          <input required name="title" maxLength={70} />
        </label>
        <label>
          Author
          <input required name="author" maxLength={60} />
        </label>
        <label>
          Why read it?
          <textarea required name="note" rows={3} maxLength={180} />
        </label>
        <button className="add">Add to shelf</button>
      </form>
    </main>
  )
}
