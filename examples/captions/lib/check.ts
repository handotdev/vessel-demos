// A small, deliberately strict profile for a single subtitle track.
function milliseconds(value: string) {
  const match = /^(?:(\d{2,4}):)?([0-5]\d):([0-5]\d)\.(\d{3})$/.exec(value)
  if (!match) return null
  return (
    ((Number(match[1] ?? 0) * 60 + Number(match[2])) * 60 + Number(match[3])) * 1000 +
    Number(match[4])
  )
}

export function check(text: string) {
  const blocks = text
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .trimEnd()
    .split(/\n[ \t]*\n+/)
  if (blocks.shift() !== 'WEBVTT') return { error: 'Start with WEBVTT followed by a blank line.' }
  if (!blocks.length) return { error: 'Include at least one cue.' }
  if (text.includes('\0')) return { error: 'Remove binary characters.' }
  let end = 0
  for (const [i, block] of blocks.entries()) {
    const lines = block.split('\n')
    const timing = lines.shift() ?? ''
    const parts = timing.split(/[ \t]+-->[ \t]+/)
    const from = milliseconds(parts[0]),
      to = milliseconds(parts[1] ?? '')
    const cue = 'Cue ' + (i + 1)
    if (parts.length !== 2 || from === null || to === null)
      return { error: cue + ' needs a timing line like 00:01.000 --> 00:03.000.' }
    if (from >= to) return { error: cue + ' must end after it starts.' }
    if (from < end)
      return {
        error:
          cue +
          ' overlaps or comes before the previous cue. Start it at ' +
          (end / 1000).toFixed(3) +
          ' seconds or later.',
      }
    if (!lines.join('').trim() || lines.some((line) => line.includes('-->')))
      return { error: cue + ' needs subtitle text and a blank line before the next cue.' }
    end = to
  }
  return { count: blocks.length }
}

export async function review(form: FormData) {
  const file = form.get('track')
  if (
    form.getAll('track').length !== 1 ||
    !(file instanceof File) ||
    !file.size ||
    file.size > 65536 ||
    !file.name.toLowerCase().endsWith('.vtt')
  )
    return { error: 'Choose one nonempty .vtt file up to 64 KiB.' }
  const bytes = await file.arrayBuffer()
  let text: string
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return { error: 'Save your captions as UTF-8 text.' }
  }
  return check(text)
}
