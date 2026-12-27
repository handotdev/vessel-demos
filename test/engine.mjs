import { existsSync } from 'node:fs'
import { chromium, firefox, webkit } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import assert from 'node:assert/strict'

export function launch(engine = 'chromium') {
  if (engine === 'firefox') return firefox.launch()
  if (engine === 'webkit') return webkit.launch()
  if (engine !== 'chromium') throw Error('Choose chromium, firefox or webkit')
  return chromium.launch({
    channel: existsSync(chromium.executablePath()) ? undefined : 'chrome',
    args: ['--disable-background-networking', '--disable-component-update', '--no-first-run'],
  })
}
export async function accessibility(page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  assert.deepEqual(
    violations.map(({ id, nodes }) => ({
      id,
      target: nodes[0].target,
      reason: nodes[0].failureSummary,
    })),
    [],
  )
}
