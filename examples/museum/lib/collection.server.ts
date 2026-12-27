export const collection = [
  {
    slug: 'arc',
    year: '1965',
    en: {
      name: 'Arc',
      medium: 'Lacquered steel, brass',
      alt: 'A red domed table lamp with a brass stem.',
      note: 'A narrow band of light escapes beneath the red dome. Look under its rim and you can see the warm underside, which softens the light before it reaches the table.',
    },
    es: {
      name: 'Arco',
      medium: 'Acero lacado, latón',
      alt: 'Una lámpara de mesa roja con pantalla abovedada y pie de latón.',
      note: 'Una estrecha franja de luz escapa bajo la cúpula roja. Bajo el borde se aprecia la superficie interior de color cálido que suaviza la luz antes de que llegue a la mesa.',
    },
  },
  {
    slug: 'hinge',
    year: '1971',
    en: {
      name: 'Hinge',
      medium: 'Painted aluminium',
      alt: 'A blue desk lamp with a bent arm and a yellow joint.',
      note: 'A single yellow hinge marks the point where the arm pivots. The wide base balances the shade as it swings across a desk.',
    },
    es: {
      name: 'Bisagra',
      medium: 'Aluminio pintado',
      alt: 'Una lámpara de escritorio azul con un brazo articulado y una bisagra amarilla.',
      note: 'Una bisagra amarilla señala el punto de giro del brazo. La base ancha equilibra la pantalla mientras se mueve sobre la mesa.',
    },
  },
  {
    slug: 'reed',
    year: '1978',
    en: {
      name: 'Reed',
      medium: 'Rice paper, bamboo',
      alt: 'A glowing paper lantern with three slender legs.',
      note: 'The shade follows a single coil of bamboo. Its shadow draws a fine line through the paper, revealing the structure that holds the lantern open.',
    },
    es: {
      name: 'Junco',
      medium: 'Papel de arroz, bambú',
      alt: 'Una linterna de papel iluminada con tres patas delgadas.',
      note: 'La pantalla sigue una única espiral de bambú. Su sombra traza una fina línea sobre el papel y revela la estructura que mantiene abierta la linterna.',
    },
  },
]
export const languages = ['en', 'es'] as const
export function objectLabel(lang: string, slug: string) {
  const index = collection.findIndex((item) => item.slug === slug)
  if ((lang !== 'en' && lang !== 'es') || index < 0)
    throw new Response('Object missing', { status: 404 })
  const item = collection[index],
    next = collection[(index + 1) % collection.length]
  const other = lang === 'es' ? 'en' : 'es'
  return {
    ...item[lang],
    lang,
    other,
    year: item.year,
    number: '0' + (index + 1),
    src: '/' + item.slug + '.svg',
    switchLabel: other === 'es' ? 'Español' : 'English',
    switchUrl: '/' + other + '/' + slug,
    nextUrl: '/' + lang + '/' + next.slug,
    nextTitle: next[lang].name,
    nextLabel: lang === 'es' ? 'Siguiente objeto' : 'Next object',
    allLabel: lang === 'es' ? 'Todos los objetos' : 'All objects',
  }
}
