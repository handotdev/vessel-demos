import { spawn } from 'node:child_process'
import { catalog, example, select, folder, vessel, cli, delivery } from './catalog.mjs'
const [, , command, ...args] = process.argv
function list() {
  console.log('Start a demo with npm run dev -- ticket-booth\n')
  for (const { level, id, summary } of catalog.toSorted(
    (a, b) =>
      ['Start', 'Build', 'Deep dive'].indexOf(a.level) -
      ['Start', 'Build', 'Deep dive'].indexOf(b.level),
  ))
    console.log(`${id.padEnd(18)} ${level.padEnd(10)} ${summary}`)
}
try {
  if (
    command === 'list' ||
    args.includes('--help') ||
    (!args.length && ['dev', 'start'].includes(command))
  )
    list()
  else if (command === 'dev' || command === 'start') {
    const { id, route } = example(args.shift())
    console.log(`${id} · try ${route}`)
    const server = spawn(process.execPath, [vessel, command, ...args], {
      cwd: folder(id),
      stdio: 'inherit',
    })
    server.on('exit', (code, signal) => {
      process.exitCode = code ?? (signal === 'SIGINT' ? 0 : 1)
    })
  } else if (command === 'explain') {
    const app = example(args.shift())
    console.log(cli(app.id, command, ...(args.length ? args : [app.route])).trim())
  } else if (command === 'build' || command === 'export') {
    const apps =
      command === 'export' && !args.length ? catalog.filter((app) => app.live) : select(args)
    for (const app of apps) {
      const { id } = app
      if (command === 'export' && !app.live)
        throw Error(`${id} needs a server. Use npm run build -- ${id}`)
      cli(id, command)
      const info = delivery(app)
      console.log(
        `${id.padEnd(18)} ${info.mode.padEnd(10)} ${info.wireBytesWithGzip} B initial JS with gzip · ${app.route}`,
      )
    }
  } else throw Error('Use npm run list to see the examples.')
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
