import { randomUUID } from 'node:crypto'
const companies = [
  'Bend',
  'New Plain',
  'Fold',
  'Grove',
  'Potluck',
  'Tandem',
  'Notch',
  'Good Signal',
  'Tonic',
  'Cursorial',
  'Blue Hour',
  'Mirador',
  'Field Trip',
]
const cities = ['Portland', 'Remote', 'Austin', 'New York', 'Chicago', 'London', 'Boston']
const roles = [
  'Product designer',
  'Design engineer',
  'Creative director',
  'Brand designer',
  'UX writer',
  'Frontend engineer',
  'Researcher',
  'Product manager',
  'Motion designer',
  'Type designer',
  'Data engineer',
]
const scopes = [
  'Commerce',
  'Identity',
  'Mobile',
  'Growth',
  'Design systems',
  'Platform',
  'Editorial',
]
const terms = ['Full time', 'Full time', 'Contract', 'Full time', 'Part time']
const size = Number(process.env.DEMO_JOBS || 5000)
if (!Number.isInteger(size) || size < 1 || size > 100000) throw new Error('Use 1 to 100,000 jobs')
const directory = Array.from({ length: size }, (_, i) => {
  const title = roles[i % roles.length],
    company = companies[(i * 3) % companies.length],
    city = cities[(i * 5 + 1) % cities.length]
  const scope = scopes[(i * 3 + Math.floor(i / 77)) % scopes.length]
  const base = 84 + ((i * 37) % 91)
  const term = terms[i % terms.length]
  return {
    id: 1001 + i,
    title,
    company,
    city,
    scope,
    term,
    base,
    range: '$' + base + 'k to $' + (base + 24) + 'k',
    search: [company, title, scope].join(' ').toLowerCase(),
  }
})
export function findJobs(url: string) {
  const form = new URL(url).searchParams
  const q = (form.get('q') || '').trim().slice(0, 80)
  const words = q.toLowerCase().split(/\s+/)
  const city = cities.find((c) => form.get('city') === c) ?? ''
  const order = form.get('sort') === 'pay' ? 'pay' : 'recent'
  const hits = directory.filter(
    (item) => (!city || item.city === city) && words.every((s) => item.search.includes(s)),
  )
  if (order === 'pay') hits.sort((a, b) => b.base - a.base || a.id - b.id)
  const pages = Math.max(1, Math.ceil(hits.length / 12))
  const raw = Number(form.get('page'))
  const page = Number.isInteger(raw) && raw > 0 ? Math.min(raw, pages) : 1
  const link = (n: number) => '/?' + new URLSearchParams({ q, city, sort: order, page: String(n) })
  const query = link(page)
  const rows = hits.slice((page - 1) * 12, page * 12).map((item) => ({
    ...item,
    initial: item.company[0],
    tone: 'tone' + (item.id % 4),
    link: '/roles/' + item.id + query.slice(1),
  }))
  // Unique per loader invocation. The cache probe compares this opaque ID across requests.
  return {
    batch: randomUUID(),
    rows,
    count: hits.length,
    page,
    pages,
    next: page < pages ? link(page + 1) : '',
    prev: page > 1 ? link(page - 1) : '',
    q,
    city,
    order,
    cities,
  }
}
export function role(id: string, url: string) {
  const job = directory[Number(id) - 1001]
  if (!job || String(job.id) !== id) throw new Response('Role not found', { status: 404 })
  return { ...job, back: '/' + new URL(url).search }
}
