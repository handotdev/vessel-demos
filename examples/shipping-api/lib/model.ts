export const stages = ['Packed', 'In transit', 'Delivered'] as const
export const cities = ['Oakland', 'Portland', 'Boise', 'Los Angeles'] as const
export type Parcel = {
  id: number
  city: string
  label: string
  stage: (typeof stages)[number]
  version: number
}
export function next(stage: Parcel['stage']) {
  return stages[stages.indexOf(stage) + 1] ?? null
}
export const etag = (p: Parcel) => '"' + p.id + '-v' + p.version + '"'
export function validate(body: Record<string, unknown>) {
  const city = cities.find((c) => c === body.city)
  const label = typeof body.label === 'string' ? body.label.trim() : ''
  return city && label.length >= 2 && label.length <= 60 ? { city, label } : null
}
