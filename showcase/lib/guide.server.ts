import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { repo } from './site.ts'

type Step = { title: string; file: string; at: string; body: string; lines?: number }
type Guide = { change: string; limit: string; steps: Step[] }

// A short marker locates the first line, even when imports move. A function
// ends at a closing brace with matching indentation unless a length is given.
export function readGuide(root: string, id: string) {
  if (!/^[a-z0-9-]+$/.test(id)) throw Error('Invalid example name')
  const entries: Record<string, Guide> = JSON.parse(readFileSync(join(root, 'guides.json'), 'utf8'))
  const guide = entries[id]
  if (!guide) throw Error('Missing guide for ' + id)
  return {
    ...guide,
    steps: guide.steps.map(({ title, file, at, body, lines }) => {
      if (
        !/^(app|lib|public)\/[a-zA-Z0-9_./\[\]-]+\.(tsx?|js)$/.test(file) ||
        file.split('/').includes('..')
      )
        throw Error('Invalid guide path ' + file)
      const code = readFileSync(join(root, 'examples', id, file), 'utf8').split(/\r?\n/)
      const first = code.findIndex((line) => line.trimStart().startsWith(at))
      if (first === -1) throw Error(`${id}/${file} is missing ${at}`)
      const space = code[first].match(/^\s*/)?.[0] ?? ''
      const end = lines
        ? first + lines
        : code.findIndex((line, i) => i > first && line === space + '}') + 1
      if (end <= first || end > code.length || end - first > 40)
        throw Error(`Check the excerpt for ${id}/${file} · ${at}`)
      const snippet = code
        .slice(first, end)
        .map((line) => line.slice(space.length))
        .join('\n')
        .trimEnd()
      const url =
        repo +
        '/blob/main/examples/' +
        id +
        '/' +
        file.split('/').map(encodeURIComponent).join('/') +
        '#L' +
        (first + 1) +
        '-L' +
        end
      return { title, body, file, url, snippet, number: first + 1 }
    }),
  }
}
