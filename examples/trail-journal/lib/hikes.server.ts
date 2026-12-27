const trails = [
  {
    slug: 'tarn',
    name: 'The glass tarn',
    place: 'Stonepass Range',
    distance: 12,
    climb: 620,
    issue: '01',
    cover: 'tarn',
    deck: 'A seam of blue between the slate and the snow.',
    description:
      'Leave the alders behind and the valley falls silent. At first the tarn looks like a spill of sky among the rocks. Then a breeze draws a pencil line all the way across the water.',
    detail:
      'A narrow saddle above the west bank has a clear view back across the basin. By late afternoon the sun hits the far wall, and the face of the mountain turns the color of copper.',
  },
  {
    slug: 'cedar',
    name: 'Beneath the cedars',
    place: 'Fernwood Basin',
    distance: 8,
    climb: 260,
    issue: '02',
    cover: 'cedar',
    deck: 'A long green corridor on the floor of the valley.',
    description:
      'Light filters through a canopy of rain. In the quiet between drops you can hear the little stream that runs under the boardwalk.',
    detail:
      'Beyond the footbridge, bright patches of moss hang from the lowest branches. Two cedars stand so close that they share a single fringe of ferns.',
  },
  {
    slug: 'mesa',
    name: 'Along the red rim',
    place: 'Aster Plateau',
    distance: 16,
    climb: 440,
    issue: '03',
    cover: 'mesa',
    deck: 'A morning on the high edge of the desert.',
    description:
      'The first light reaches the rim well before it touches the sand below. Fine veins of white stone run across the overlook, broken here and there by the prints of a passing bird.',
    detail:
      'From the last bluff the winding creek is a pale ribbon. As the shadows shorten, the whole basin seems to get wider.',
  },
]
export function index() {
  return trails.map(({ slug, name, place, cover, issue, deck }) => ({
    slug,
    name,
    place,
    cover,
    issue,
    deck,
  }))
}
export function getTrail(slug: string) {
  const i = trails.findIndex((t) => t.slug === slug)
  if (i < 0) throw new Response('No such trail', { status: 404 })
  return { ...trails[i], next: index()[(i + 1) % trails.length] }
}
