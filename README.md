# Vessel demos

**24 working React and TypeScript projects built with [Vessel](https://vesseljs.com/).** Try 10 in your browser. Download any one as a self-contained project with a lockfile, a guide and a first change to try. No API keys or service accounts required.

[Browse the gallery](https://handotdev.github.io/vessel-demos/) · [Compare initial JavaScript](https://handotdev.github.io/vessel-demos/compare/) · [Find an example](#directory) · [Contribute](CONTRIBUTING.md)

[![The gallery showing a printable ticket, an illustrated hiking guide and a vector poster editor](docs/gallery.jpg)](https://handotdev.github.io/vessel-demos/)

## Start with one file

[Open the ticket booth](https://handotdev.github.io/vessel-demos/play/ticket-booth/) and add a ticket. The total changes from $28 to $42. [The page](examples/ticket-booth/app/page.tsx) contains the data loader, the React counter and the print button. Change the price and check your prediction.

**Want just this app?** [Download the ticket booth](https://handotdev.github.io/vessel-demos/download/ticket-booth.zip), unzip it, then run `npm ci` and `npm run dev` inside its folder.

**Want the collection?** Use Node.js 24 and npm 10 or newer. The default Vessel listener supports Apple silicon and glibc Linux on x64 and ARM64. See [setup and troubleshooting](docs/running.md) for the Node listener and other options.

```sh
git clone https://github.com/handotdev/vessel-demos.git
cd vessel-demos
npm ci
npm run dev -- ticket-booth
```

Run `npm run list` to find the other names. To start a new project from a demo, choose an unused destination whose parent already exists.

```sh
npm run copy -- storefront ../my-shop
cd ../my-shop
npm ci
npm run dev
```

## What are you trying to learn?

| I want to… | Start here | Then try |
| --- | --- | --- |
| See where React is needed | [HTML-only docs](examples/docs/) | [A recipe with one interactive section](examples/recipe/) |
| Save a form without browser JavaScript | [Book a class](examples/studio-booking/) | [Check a file upload](examples/captions/) |
| Build a store | [Product pages and a bag](examples/storefront/) | [Retry a shipping request safely](examples/shipping-api/) |
| Make slow data feel fast | [Stream a train board](examples/train-board/) | [Stream text and handle cancellation](examples/streaming-chat/) |
| Build a multi-user app | [Voting in two windows](examples/live-poll/) | [Edit conflicts and recovery](examples/markdown-editor/) |
| Handle thousands of rows | [Search on the server](examples/job-board/) | [Compare virtual lists and pagination](examples/issue-tracker/) |
| Design a creative tool | [Interactive SVG](examples/poster-studio/) | [A keyboard-playable puzzle](examples/circuit-game/) |

## Directory

Each title opens the project and its guide. **Live** runs an exported site on GitHub Pages. **Local** opens the walkthrough for a project that uses a server or a dedicated origin. The ZIP contains everything you need to install that project.

<!-- catalog:start -->

### Start

Read one route at a time. Try an interaction, change a value and inspect the result.

| Source and guide | What to look for | Delivery | Preview | Download |
| --- | --- | --- | --- | --- |
| [Ticket booth](examples/ticket-booth/) | Server loader, React state, Print CSS | Full React | [Live ↗](https://handotdev.github.io/vessel-demos/play/ticket-booth/) | [ZIP](https://handotdev.github.io/vessel-demos/download/ticket-booth.zip) |
| [Trail journal](examples/trail-journal/) | Static paths, Isolated widget, useHydrated | Isolated widget | [Live ↗](https://handotdev.github.io/vessel-demos/play/trail-journal/hikes/tarn/) | [ZIP](https://handotdev.github.io/vessel-demos/download/trail-journal.zip) |
| [Recipe calculator](examples/recipe/) | Isolated widget, Typed props, Static export | Isolated widget | [Live ↗](https://handotdev.github.io/vessel-demos/play/recipe/) | [ZIP](https://handotdev.github.io/vessel-demos/download/recipe.zip) |
| [Print archive](examples/print-gallery/) | Static export, HTML only, Generated paths | HTML only | [Live ↗](https://handotdev.github.io/vessel-demos/play/print-gallery/) | [ZIP](https://handotdev.github.io/vessel-demos/download/print-gallery.zip) |
| [Documentation site](examples/docs/) | Catch-all route, RSS, Custom 404 | HTML only | [Live ↗](https://handotdev.github.io/vessel-demos/play/docs/guide/events/receive/) | [ZIP](https://handotdev.github.io/vessel-demos/download/docs.zip) |
| [Museum guide](examples/museum/) | Localization, Nested routes, Static export | HTML only | [Live ↗](https://handotdev.github.io/vessel-demos/play/museum/) | [ZIP](https://handotdev.github.io/vessel-demos/download/museum.zip) |
| [Job directory](examples/job-board/) | GET forms, Cached loaders, Pagination | HTML only | [Local](https://handotdev.github.io/vessel-demos/examples/job-board/) | [ZIP](https://handotdev.github.io/vessel-demos/download/job-board.zip) |

### Build

Combine pages, form submissions, server data or browser APIs into a working tool.

| Source and guide | What to look for | Delivery | Preview | Download |
| --- | --- | --- | --- | --- |
| [Poster studio](examples/poster-studio/) | SVG, Pointer events, Undo history | Full React | [Live ↗](https://handotdev.github.io/vessel-demos/play/poster-studio/) | [ZIP](https://handotdev.github.io/vessel-demos/download/poster-studio.zip) |
| [Workshop booking](examples/studio-booking/) | Native forms, SQLite, Server actions | HTML only | [Local](https://handotdev.github.io/vessel-demos/examples/studio-booking/) | [ZIP](https://handotdev.github.io/vessel-demos/download/studio-booking.zip) |
| [Ceramics shop](examples/storefront/) | Shared layout, Dynamic routes, JSON API | Full React | [Local](https://handotdev.github.io/vessel-demos/examples/storefront/) | [ZIP](https://handotdev.github.io/vessel-demos/download/storefront.zip) |
| [Train departures](examples/train-board/) | Suspense, HTML streaming, Cancellation | Full React | [Local](https://handotdev.github.io/vessel-demos/examples/train-board/) | [ZIP](https://handotdev.github.io/vessel-demos/download/train-board.zip) |
| [City explorer](examples/city-map/) | SVG map, Server data, Keyboard controls | Full React | [Live ↗](https://handotdev.github.io/vessel-demos/play/city-map/) | [ZIP](https://handotdev.github.io/vessel-demos/download/city-map.zip) |
| [Sales dashboard](examples/analytics/) | Aggregation, URL filters, CSV export | Full React | [Local](https://handotdev.github.io/vessel-demos/examples/analytics/) | [ZIP](https://handotdev.github.io/vessel-demos/download/analytics.zip) |
| [Streaming chat](examples/streaming-chat/) | Response streams, AbortController, Local fixture | Full React | [Local](https://handotdev.github.io/vessel-demos/examples/streaming-chat/) | [ZIP](https://handotdev.github.io/vessel-demos/download/streaming-chat.zip) |
| [Caption checker](examples/captions/) | Multipart forms, File validation, Server action | HTML only | [Local](https://handotdev.github.io/vessel-demos/examples/captions/) | [ZIP](https://handotdev.github.io/vessel-demos/download/captions.zip) |
| [Circuit puzzle](examples/circuit-game/) | Game state, Keyboard play, Graph traversal, CSS Modules | Full React | [Live ↗](https://handotdev.github.io/vessel-demos/play/circuit-game/) | [ZIP](https://handotdev.github.io/vessel-demos/download/circuit-game.zip) |
| [Community bookshelf](examples/book-club/) | Cache invalidation, SQLite, Native forms | HTML only | [Local](https://handotdev.github.io/vessel-demos/examples/book-club/) | [ZIP](https://handotdev.github.io/vessel-demos/download/book-club.zip) |
| [CSV importer](examples/csv-import/) | Local files, Validation, Papa Parse | Full React | [Live ↗](https://handotdev.github.io/vessel-demos/play/csv-import/) | [ZIP](https://handotdev.github.io/vessel-demos/download/csv-import.zip) |

### Deep dive

Work through concurrency, recovery, offline behavior and permissions.

| Source and guide | What to look for | Delivery | Preview | Download |
| --- | --- | --- | --- | --- |
| [Issue tracker](examples/issue-tracker/) | Virtual lists, SQLite, Optimistic UI | Full React | [Local](https://handotdev.github.io/vessel-demos/examples/issue-tracker/) | [ZIP](https://handotdev.github.io/vessel-demos/download/issue-tracker.zip) |
| [Live voting](examples/live-poll/) | Server-sent events, SQLite, Reconnects | Full React | [Local](https://handotdev.github.io/vessel-demos/examples/live-poll/) | [ZIP](https://handotdev.github.io/vessel-demos/download/live-poll.zip) |
| [Markdown notebook](examples/markdown-editor/) | Autosave, Markdown, Conflict recovery | Full React | [Local](https://handotdev.github.io/vessel-demos/examples/markdown-editor/) | [ZIP](https://handotdev.github.io/vessel-demos/download/markdown-editor.zip) |
| [Offline pantry](examples/offline-pantry/) | Service worker, IndexedDB, Offline UI | Full React | [Local](https://handotdev.github.io/vessel-demos/examples/offline-pantry/) | [ZIP](https://handotdev.github.io/vessel-demos/download/offline-pantry.zip) |
| [Shipping console](examples/shipping-api/) | Route handlers, Idempotency, ETags | Full React | [Local](https://handotdev.github.io/vessel-demos/examples/shipping-api/) | [ZIP](https://handotdev.github.io/vessel-demos/download/shipping-api.zip) |
| [Team inbox](examples/team-inbox/) | Session cookies, Roles, Action forms | Full React | [Local](https://handotdev.github.io/vessel-demos/examples/team-inbox/) | [ZIP](https://handotdev.github.io/vessel-demos/download/team-inbox.zip) |

<!-- catalog:end -->

## See what reaches the browser

Vessel picks a delivery mode for a route. These three projects make the difference visible.

```sh
npm run build -- docs recipe ticket-booth
npm run explain -- recipe
```

- **HTML only** sends the page without initial client JavaScript. Follow links or submit native forms.
- **Isolated widget** sends React for a specific interactive part of the page. The surrounding article stays HTML.
- **Full React** renders the initial page on the server, then lets React handle the interactive view.

[Compare all 24 routes](https://handotdev.github.io/vessel-demos/compare/) or [read the measurement notes](docs/delivery.md). The gzip estimate covers initial JavaScript. Measure the full page and your own workload before drawing conclusions about speed.

## Work on the collection

```sh
npm run gallery
```

This builds the gallery, the downloadable projects and the live demos. Open the URL printed in the terminal. The [gallery itself](showcase/) is a Vessel app. Its [catalog](catalog.json) also has a [public JSON version](https://handotdev.github.io/vessel-demos/examples.json) with measured sizes and links.

```sh
npm run check
npm test
npx playwright install chromium
npm run test:browser -- ticket-booth train-board
```

See [contributing](CONTRIBUTING.md) for the full checks and how to add an example. The [browser tests](test/flows/) use fresh temporary state.

## Scope and license

The examples pin `vessel-react@0.2.0-alpha.21`, an alpha release. They use fictional data, simulated transactions and local storage where appropriate. Each guide describes its limits. Review identity, permissions, persistence and error handling before using a demo with real visitors or private data.

[MIT](LICENSE) · The gallery adapts the icons and river illustration from the [Vessel website](https://github.com/handotdev/vessel/tree/main/examples/docs) under the [same license](https://github.com/handotdev/vessel/blob/main/LICENSE). The [self-hosted fonts](showcase/public/type/) include their own licenses.
