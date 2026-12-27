import type { Revision } from './notebook.server.ts'

type Change = { base: Revision; body: string }
const key = 'folio.unsaved.journal.v1'
// A blocked or full storage area should still allow recovery within this document.
// The WeakMap is only accessed from browser effects and is scoped to the tab.
const memory = new WeakMap<Window, string | null>()
const validBody = (v: unknown): v is string => typeof v === 'string' && v.length <= 50000

export function remember(tab: Window, change: Change | null) {
  const value = change === null ? null : JSON.stringify(change)
  memory.set(tab, value)
  try {
    if (value === null) tab.sessionStorage.removeItem(key)
    else tab.sessionStorage.setItem(key, value)
  } catch {
    // The in-memory copy still covers same-document navigation.
  }
}

export function recover(tab: Window, current: Revision) {
  try {
    const text = memory.has(tab) ? memory.get(tab) : tab.sessionStorage.getItem(key)
    if (!text) return null
    const change = JSON.parse(text)
    const base = change?.base
    if (
      !validBody(change?.body) ||
      !validBody(base?.body) ||
      !Number.isSafeInteger(base.version) ||
      base.version < 1
    )
      return null
    if (change.body === current.body) return null
    const match = base.version === current.version && base.body === current.body
    return {
      body: change.body,
      base: { body: base.body, version: base.version } as Revision,
      conflict: match ? null : current,
    }
  } catch {
    return null
  }
}
