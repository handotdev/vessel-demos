export const prints = [
  {
    slug: 'blue-hour',
    title: 'Blue hour',
    alt: 'A sliver of pale road cuts between two blue hills at sunset.',
    ink: 'Ultramarine / vermilion',
    note: 'The valley is the last shape to appear. It is bare paper, left clear where two layers of blue overlap.',
  },
  {
    slug: 'rain-line',
    title: 'Rain line',
    alt: 'Diagonal lines of rain fall behind a bright green bench.',
    ink: 'Spruce / citron',
    note: 'The horizon doubles as a park bench. A single line of yellow makes it possible to sit still in a print full of motion.',
  },
  {
    slug: 'soundings',
    title: 'Soundings',
    alt: 'Coral and gold waves cross a dark circle on pink paper.',
    ink: 'Rose / saffron',
    note: 'Two bands of colour record the same wave. The dark disk underneath makes the small shifts in their spacing visible.',
  },
  {
    slug: 'portico',
    title: 'Portico',
    alt: 'Three nested coral arches with a small yellow sun.',
    ink: 'Madder / blush',
    note: 'A walk through three doorways, each one a little closer to the sun. The shadows keep the same angle throughout.',
  },
  {
    slug: 'thread',
    title: 'Thread',
    alt: 'Curved blue, black and red lines interlock around a yellow dot.',
    ink: 'Indigo / ochre',
    note: 'Two loops have no visible beginning. The point of yellow holds the strands together as they pull toward the margins.',
  },
  {
    slug: 'low-tide',
    title: 'Low tide',
    alt: 'A lime moon rises above four stripes of reflected light on a blue sea.',
    ink: 'Periwinkle / carbon',
    note: 'Four lines make the surface of the harbour. The reflection disappears on the left as the pier comes into view.',
  },
].map((print, index) => ({
  ...print,
  number: String(index + 1).padStart(2, '0'),
  href: '/prints/' + print.slug,
  image: '/' + print.slug + '.svg',
}))
