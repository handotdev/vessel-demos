# Trail journal · Highline

Read three illustrated field notes and change the walking pace on one trail.

**Start** · Isolated widget · Static paths · useHydrated

[Open live demo](https://handotdev.github.io/vessel-demos/play/trail-journal/hikes/tarn/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/trail-journal.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the printed URL and visit `/hikes/tarn`. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Move the pace slider one step to the right. The estimate for The glass tarn becomes 2h 40m.

## Read the code

### 1. List the paths

[`app/hikes/[slug]/page.tsx`](app/hikes/%5Bslug%5D/page.tsx) · [Line 5 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/trail-journal/app/hikes/%5Bslug%5D/page.tsx#L5-L7)

The bracketed folder accepts a slug. This function tells the static exporter which slugs exist. It reads the same index as the home page.

### 2. Find one walk

[`lib/hikes.server.ts`](lib/hikes.server.ts) · [Line 55 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/trail-journal/lib/hikes.server.ts#L55-L59)

The loader reads the slug and returns one story. A missing entry produces a 404 response. The next walk is picked from the same ordered collection.

### 3. Limit the interactive area

[`app/hikes/[slug]/page.tsx`](app/hikes/%5Bslug%5D/page.tsx) · [Line 11 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/trail-journal/app/hikes/%5Bslug%5D/page.tsx#L11-L14)

Only the pace calculator needs state. It receives a number, converts hours to minutes and updates an output when the slider moves. The story remains static HTML.

## Make it yours

Write a fourth trail in the collection and give it a public illustration. Export the app and check that both the index and the new URL exist.

## Before you ship

Exported text, coordinates and illustrations are public. Rebuild after editing an article. The walking estimate uses a constant pace and fictional terrain.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /hikes/tarn
npm run export
```

Serve the contents of `dist/` at the root of a static site. Expect **Isolated widget** for `/hikes/tarn`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/trail-journal.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/trail-journal/) · [MIT license](LICENSE)
