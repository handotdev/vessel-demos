export const choices = [
  {
    key: 'print',
    label: 'Block printing',
    description: 'Carve a stamp and pull a two-color print.',
  },
  {
    key: 'paper',
    label: 'Paper marbling',
    description: 'Float pigments and lift a swirling pattern.',
  },
  { key: 'book', label: 'Book binding', description: 'Stitch a pocket notebook by hand.' },
] as const
export type Snapshot = { revision: number; counts: number[]; total: number }
export function winner({ counts }: Snapshot) {
  const best = Math.max(...counts)
  const top = choices.filter((_, i) => counts[i] === best)
  return top.length === 1 ? top[0].label + ' leads' : 'Tied for first'
}
