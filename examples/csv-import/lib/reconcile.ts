import Papa from 'papaparse'
export type Entry = { ref: string; date: string; vendor: string; cents: number }
export type Parsed = { entry: Entry; reason: string; line: number }
export const example = `ref,date,vendor,amount
M-4401,2026-08-06,Harbor Press,88.00
M-4402,2026-08-07,"Ink, Paper & Co.",216.15
M-4403,2026-08-08,Studio refund,-24.00
M-4401,2026-08-06,Harbor Press,88.00
M-4404,2026-08-10,North Freight,42.9x
M-4405,2026-08-12,Elm Books,54.00`
export function cents(raw: string) {
  if (!/^-?\d{1,8}(\.\d{1,2})?$/.test(raw)) return null
  const [whole, fraction = ''] = raw.replace(/^-/, '').split('.')
  return (Number(whole) * 100 + Number(fraction.padEnd(2, '0'))) * (raw.startsWith('-') ? -1 : 1)
}
export function usd(value: number) {
  return (
    (value < 0 ? '-' : '') +
    '$' +
    (Math.abs(value) / 100).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  )
}
export function reconcile(text: string, book: Entry[]): Parsed[] {
  const result = Papa.parse<string[]>(text, { delimiter: ',', skipEmptyLines: 'greedy' })
  if (result.errors.length) throw new Error('Check the quotes in this CSV.')
  const [header, ...records] = result.data
  if (
    header?.map((h) => h.trim().toLowerCase()).join(',') !== 'ref,date,vendor,amount' ||
    header.length !== 4
  )
    throw new Error('Use these four columns in order. ref, date, vendor, amount.')
  if (!records.length || records.length > 50000)
    throw new Error('Use a CSV with 1 to 50,000 data rows.')
  const seen = new Set(book.map((e) => e.ref))
  return records.map((row, i) => {
    const [ref = '', date = '', vendor = '', amount = ''] = row.map((c) => c.trim())
    const value = cents(amount)
    const stamp = new Date(date + 'T00:00:00Z')
    const reason =
      row.length !== 4
        ? 'Column count'
        : !/^[A-Za-z0-9_-]{1,36}$/.test(ref)
          ? 'Invalid reference'
          : !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
              Number.isNaN(stamp.getTime()) ||
              stamp.toISOString().slice(0, 10) !== date
            ? 'Invalid date'
            : !vendor || vendor.length > 128
              ? 'Check vendor'
              : value === null
                ? 'Invalid amount'
                : seen.has(ref)
                  ? 'Duplicate'
                  : ''
    if (!reason) seen.add(ref)
    return { entry: { ref, date, vendor, cents: value ?? 0 }, line: i + 2, reason }
  })
}
