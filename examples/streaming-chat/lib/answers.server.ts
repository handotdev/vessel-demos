const answers = [
  [
    'coffee',
    'Start at the corner café beside the old post office. Follow the brass signs down Mill Lane to the public roastery. The courtyard has the best morning light. Walk back along the canal and stop at the bakery for a cardamom bun.',
  ],
  [
    'rain',
    'Take the covered arcade to the city museum. The upstairs reading room looks over the wet rooftops. At noon, cross the enclosed footbridge to the food hall. If the rain lets up, walk back through the botanical garden.',
  ],
  [
    'walk',
    'Start at the east fountain and follow the river west. Turn uphill at the red footbridge. A short staircase leads to the old observatory and a view across the harbor. Return by the quieter path through the orchard.',
  ],
  [
    'art',
    'Begin in the print studio courtyard. The small gallery next door keeps a rotating collection of landscape prints. Walk north to the tiled steps, then follow the blue ceramic markers to the outdoor sculpture garden.',
  ],
]
export function answer(prompt: string) {
  const pair = answers.find(([topic]) => prompt.toLowerCase().includes(topic))
  return (
    pair?.[1] ??
    'For a first visit to Alder Bay, start at the harbor market. Take a short walk along the water and spend the afternoon in the print district. Ask about coffee, rain, a walk or art for a more specific route.'
  )
}
export function chunks(prompt: string) {
  return answer(prompt).match(/(?:\S+\s*){1,2}/g) ?? []
}
