const chapters = [
  [
    'events/receive',
    'Receive events',
    'Follow a delivery from the rehearsal room to the mixing desk.',
    'Point the receiver at a room and choose the events you need. Each delivery carries a sequence number so you can identify a replay.',
    'event.received',
  ],
  [
    'events/replay',
    'Replay a take',
    'Rebuild a missing stretch of a session without recording it again.',
    'Use the last acknowledged sequence number as the start of your replay. The receiver will skip the material it already has.',
    'event.replayed',
  ],
  [
    'rooms/invite',
    'Invite a performer',
    'Share the sound check with one more musician.',
    'Open the room and choose Invite. A performer can listen and add a track. Only the host can publish the final mix.',
    'room.joined',
  ],
  [
    'rooms/close',
    'Close the room',
    'Finish a recording session and release the room.',
    'Wait for every channel to finish uploading. The final archive includes the raw takes and a stereo preview.',
    'room.closed',
  ],
  [
    'mixes/create',
    'Create a mix',
    'Combine your favorite takes into a single mix.',
    'Choose the channels to include. A mix points to the original tracks, so you can always go back to the source.',
    'mix.created',
  ],
  [
    'mixes/publish',
    'Publish the mix',
    'Give listeners a permanent link to the finished session.',
    'Select the approved mix, check the running order and publish. A new version gets its own address.',
    'mix.published',
  ],
]

export function paths() {
  return chapters.map((chapter) => chapter[0])
}
export function getGuide(path: string) {
  const index = chapters.findIndex((ch) => ch[0] === path)
  if (index < 0) throw new Response('Guide missing', { status: 404 })
  const [slug, name, subtitle, body, event] = chapters[index]
  const count = chapters.length
  const nav = (n: number) => ({
    href: '/guide/' + chapters[n][0],
    title: chapters[n][1],
    active: n === index,
  })
  return {
    name,
    subtitle,
    body,
    event,
    section: slug.split('/')[0],
    number: index + 1,
    next: nav((index + 1) % count),
    prev: nav((index + count - 1) % count),
    links: chapters.map((_, n) => nav(n)),
    example: JSON.stringify(
      { type: event, room: 'studio-2', sequence: 108 + index, track: 'Rhodes' },
      null,
      2,
    ),
  }
}
export function entries() {
  return chapters.map(([path, title, summary]) => ({
    path,
    title,
    summary,
    group: path.split('/')[0],
  }))
}
