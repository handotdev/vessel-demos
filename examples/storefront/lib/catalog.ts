export const products = [
  {
    id: 'cove',
    name: 'Cove mug',
    kind: 'Cups',
    price: 3400,
    stock: 6,
    color: '#b45d38',
    ground: '#ead9c7',
    shape: 'mug',
    note: 'A generous handle and a warm iron slip. Holds 340 ml.',
  },
  {
    id: 'dune',
    name: 'Dune bowl',
    kind: 'Bowls',
    price: 4200,
    stock: 4,
    color: '#dfcdb2',
    ground: '#c9d0bd',
    shape: 'bowl',
    note: 'A low, open bowl with a softly rolled rim. Diameter 19 cm.',
  },
  {
    id: 'estuary',
    name: 'Estuary vase',
    kind: 'Vases',
    price: 7800,
    stock: 2,
    color: '#477264',
    ground: '#e0d9c5',
    shape: 'bottle',
    note: 'A close neck for small arrangements and single stems. Height 24 cm.',
  },
  {
    id: 'milk',
    name: 'Milk cup',
    kind: 'Cups',
    price: 2800,
    stock: 9,
    color: '#eee2c5',
    ground: '#cdad95',
    shape: 'cup',
    note: 'A small cup for short coffee, finished in a satin cream glaze. Holds 150 ml.',
  },
  {
    id: 'silt',
    name: 'Silt bowl',
    kind: 'Bowls',
    price: 5900,
    stock: 3,
    color: '#896f56',
    ground: '#e1d8ce',
    shape: 'bowl',
    note: 'Layered ash and salt tones, made for sharing. Diameter 25 cm.',
  },
  {
    id: 'lake',
    name: 'Lake pitcher',
    kind: 'Vases',
    price: 6800,
    stock: 4,
    color: '#516779',
    ground: '#d4d7d1',
    shape: 'jug',
    note: 'A tall silhouette with a pulled handle. Holds one liter.',
  },
] as const
export type Product = (typeof products)[number]
export type Bag = Record<string, number>
export const money = (cents: number) => '$' + (cents / 100).toFixed(2)
export function validBag(value: unknown): value is Bag {
  return (
    !!value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.entries(value).every(([id, n]) => {
      const item = products.find((x) => x.id === id)
      return item && Number.isSafeInteger(n) && n > 0 && n <= item.stock
    })
  )
}
export function lines(bag: Bag) {
  return products
    .filter((item) => bag[item.id])
    .map((item) => ({ item, count: bag[item.id], cost: item.price * bag[item.id] }))
}
export function quote(bag: Bag) {
  const subtotal = lines(bag).reduce((sum, row) => sum + row.cost, 0)
  const delivery = subtotal > 0 && subtotal < 10000 ? 800 : 0
  return { subtotal, delivery, total: subtotal + delivery }
}
