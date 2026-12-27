import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { catalog, root, folder } from './catalog.mjs'
import { base, origin } from './static.mjs'
import { readGuide } from '../showcase/lib/guide.server.ts'

const check = process.argv.includes('--check')
const site = origin + base
const repo = 'https://github.com/handotdev/vessel-demos'
const md = (path) => path.split('/').map(encodeURIComponent).join('/')
const delivery = { full: 'Full React', html: 'HTML only', islands: 'Isolated widget' }
function save(path, value) {
  const body = value.trim() + '\n'
  if (!check) return writeFileSync(path, body)
  if (!existsSync(path) || readFileSync(path, 'utf8') !== body)
    throw Error(path + ' needs npm run docs')
}
function detail(app) {
  const { id, route, title, summary, task, mode, level, tags, name, live } = app
  const guide = readGuide(root, id)
  const production = id === 'offline-pantry'
  const db = existsSync(join(folder(id), 'lib/db.server.ts')) || id === 'book-club'
  const details = site + 'examples/' + id + '/'
  const href = site + 'play/' + id + route + (route === '/' ? '' : '/')
  const links = [
    live ? '[Open live demo](' + href + ')' : '[Desktop and phone previews](' + details + ')',
    '[Download ZIP](' + site + 'download/' + id + '.zip)',
    '[All examples](' + site + ')',
  ]
  const prose = guide.steps
    .map(
      ({ title, file, number, url, body }, i) => `### ${i + 1}. ${title}

[\`${file}\`](${md(file)}) · [Line ${number} on GitHub](${url})

${body}`,
    )
    .join('\n\n')
  return `# ${title} · ${name}

${summary}

**${level}** · ${delivery[mode]} · ${tags.filter((tag) => tag !== delivery[mode]).join(' · ')}

${links.join(' · ')}

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

\`\`\`sh
npm ci
${production ? 'npm run build\nnpm start' : 'npm run dev'}
\`\`\`

Open ${route === '/' ? 'the URL printed by Vessel' : 'the printed URL and visit \`' + route + '\`'}${route === '/stock' ? ' and wait for **Offline copy ready**' : ''}. ${production ? 'Use a production build to exercise the worker.' : 'Pass \`-- --no-open\` to the dev command to skip opening a browser.'}

## Try this

${task}

## Read the code

${prose}

## Make it yours

${guide.change}

## Before you ship

${guide.limit}
${db ? '\nThe server creates SQLite files in \`.data/\`. Stop it and move that directory aside to start with fresh data. Set \`DEMO_DATA_DIR\` to change the location.\n' : ''}
## Verify the build

\`\`\`sh
npm run check
npm run build
npm run explain -- ${route}
${live ? 'npm run export' : 'npm start'}
\`\`\`

${live ? 'Serve the contents of \`dist/\` at the root of a static site.' : 'The production server runs the same application as the development command with the built assets.'} Expect **${delivery[mode]}** for \`${route}\`.

[Browser test](${repo}/blob/main/test/flows/${id}.mjs) · [Gallery walkthrough](${details}) · [MIT license](LICENSE)
`
}
function directory() {
  return [
    [
      'Start',
      'Read one route at a time. Try an interaction, change a value and inspect the result.',
    ],
    ['Build', 'Combine pages, form submissions, server data or browser APIs into a working tool.'],
    ['Deep dive', 'Work through concurrency, recovery, offline behavior and permissions.'],
  ]
    .map(([level, description]) => {
      const rows = catalog
        .filter((entry) => entry.level === level)
        .map((app) => {
          const { id, title, route } = app
          const demo = app.live
            ? '[Live ↗](' + site + 'play/' + id + route + (route === '/' ? '' : '/') + ')'
            : '[Local](' + site + 'examples/' + id + '/)'
          return `| [${title}](examples/${id}/) | ${app.tags.join(', ')} | ${delivery[app.mode]} | ${demo} | [ZIP](${site}download/${id}.zip) |`
        })
        .join('\n')
      return `### ${level}

${description}

| Source and guide | What to look for | Delivery | Preview | Download |
| --- | --- | --- | --- | --- |
${rows}`
    })
    .join('\n\n')
}
for (const app of catalog) save(join(folder(app.id), 'README.md'), detail(app))
const path = join(root, 'README.md')
const text = readFileSync(path, 'utf8')
const start = '<!-- catalog:start -->',
  end = '<!-- catalog:end -->'
if (!text.includes(start) || !text.includes(end)) throw Error('Missing README catalog markers')
save(path, text.split(start)[0] + start + '\n\n' + directory() + '\n\n' + end + text.split(end)[1])
console.log(check ? 'Checked' : 'Wrote', catalog.length, 'walkthroughs and the directory')
