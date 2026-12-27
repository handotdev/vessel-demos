# Documentation site · Relay

Follow a recording API guide, inspect a payload and browse its RSS feed.

**Start** · HTML only · Catch-all route · RSS · Custom 404

[Open live demo](https://handotdev.github.io/vessel-demos/play/docs/guide/events/receive/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/docs.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the printed URL and visit `/guide/events/receive`. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Open the sample event, then follow Replay a take. Use the wordmark to return to the index.

## Read the code

### 1. Map a path to a chapter

[`app/guide/[...slug]/page.tsx`](app/guide/%5B...slug%5D/page.tsx) · [Line 3 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/docs/app/guide/%5B...slug%5D/page.tsx#L3-L8)

The catch-all route receives an array of path segments. Split the stored string to enumerate pages and join it again inside the loader.

### 2. Handle a missing page

[`app/404.tsx`](app/404.tsx) · [Line 1 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/docs/app/404.tsx#L1-L9)

A missing guide returns a 404. The custom page gives readers a route back to the complete index.

### 3. Publish a feed

[`app/feed.xml/route.ts`](app/feed.xml/route.ts) · [Line 2 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/docs/app/feed.xml/route.ts#L2-L17)

A GET handler builds XML from the same chapter data. Static export writes the result to feed.xml. Escape XML characters before adding titles from outside this trusted dataset.

## Make it yours

Add another chapter and give it a path with two segments. Export the site. Check the sidebar, previous and next links, the RSS feed and the generated HTML file.

## Before you ship

The API and events are fictional. Configure the feed origin before publishing under your own domain. The app sets a zero-byte initial JavaScript budget.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /guide/events/receive
npm run export
```

Serve the contents of `dist/` at the root of a static site. Expect **HTML only** for `/guide/events/receive`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/docs.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/docs/) · [MIT license](LICENSE)
