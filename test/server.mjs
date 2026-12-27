import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { folder, vessel } from '../tools/catalog.mjs'

// A new directory per server keeps destructive browser exercises away from local demo data.
export async function usingServer(id, engine, test) {
  const state = mkdtempSync(join(tmpdir(), 'vessel-demo-'))
  const env = { ...process.env, NO_COLOR: '1', DEMO_DATA_DIR: state }
  for (const key of Object.keys(env)) {
    if (/^(VESSEL_|BLESS_|NODE_ENV$|PORT$)/.test(key)) delete env[key]
  }
  const child = spawn(
    process.execPath,
    [vessel, 'start', '--host', '127.0.0.1', '--port', '0', '--engine', engine],
    {
      cwd: folder(id),
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: process.platform !== 'win32',
    },
  )
  const exited = new Promise((resolve) => child.once('close', resolve))
  const stop = (signal = 'SIGTERM') => {
    if (!child.pid) return
    try {
      if (process.platform === 'win32') child.kill(signal)
      else process.kill(-child.pid, signal)
    } catch (err) {
      if (err.code !== 'ESRCH') throw err
    }
  }
  const cleanup = () => stop()
  process.on('exit', cleanup)
  let logs = '',
    timer
  try {
    const url = await new Promise((resolve, reject) => {
      const receive = (chunk) => {
        logs = (logs + chunk).slice(-4000)
        const url = logs.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]
        if (url) {
          clearTimeout(timer)
          resolve(url)
        }
      }
      timer = setTimeout(() => reject(Error('Server startup timed out')), 30000)
      child.stdout.on('data', receive)
      child.stderr.on('data', receive)
      child.once('error', reject)
      child.once('exit', (code) => reject(Error(`${id} exited with ${code}`)))
    })
    return await test({ url, state })
  } catch (err) {
    console.error(logs)
    throw err
  } finally {
    clearTimeout(timer)
    process.off('exit', cleanup)
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGTERM')
    const force = setTimeout(() => stop('SIGKILL'), 4500)
    try {
      await exited
    } finally {
      clearTimeout(force)
      rmSync(state, { recursive: true, force: true })
    }
  }
}
