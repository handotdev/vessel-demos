import { kinds, river, type Place } from './geo.ts'
const names = [
  'Juniper',
  'Grain',
  'Lime',
  'Arc',
  'Cobalt',
  'Paper',
  'Marigold',
  'Sunrise',
  'Wren',
  'Elm',
  'Moss',
  'Mango',
  'Capstan',
  'Mercury',
  'Morrow',
  'Cedar',
  'Union',
  'Indigo',
  'Violet',
  'Little Fox',
  'Cove',
  'Big Sky',
  'Dusk',
  'Key',
  'Willow',
]
const suffix = ['Coffee', 'Reading Room', 'Gardens', 'Studio']
export function places(n = Number(process.env.DEMO_PLACES || 480)): Place[] {
  if (!Number.isInteger(n) || n < 12 || n > 5000) throw Error('Choose 12 to 5,000 places')
  let seed = 181
  const rnd = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  return Array.from({ length: n }, (_, i) => {
    let x = 0,
      y = 0
    do {
      x = 25 + Math.floor(rnd() * 950)
      y = 25 + Math.floor(rnd() * 600)
    } while (Math.abs(y - river(x)) < 44)
    const area = (
      y < river(x)
        ? ['North End', 'Civic Hill', 'The Heights']
        : ['Meadow', 'Old Town', 'South Quay']
    )[Math.floor(x / 334)]
    const name =
      names[i % names.length] +
      ' ' +
      suffix[i % 4] +
      (i >= 100 ? ' ' + (1 + Math.floor(i / 100)) : '')
    return { id: i + 1, name, x, y, kind: kinds[i % 4], area }
  })
}
