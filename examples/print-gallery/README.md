# Print archive · Offset

Browse an edition of graphic prints and follow each piece to its own page.

**Start** · HTML only · Static export · Generated paths

[Open live demo](https://handotdev.github.io/vessel-demos/play/print-gallery/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/print-gallery.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Open a print and follow the next print link. Check that the collection works with scripts disabled.

## Read the code

### 1. Render an index

[`app/page.tsx`](app/page.tsx) · [Line 4 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/print-gallery/app/page.tsx#L4-L6)

The index reads a public set of artworks. The anchor and image for each print are part of the HTML document.

### 2. Generate individual pages

[`app/prints/[slug]/page.tsx`](app/prints/%5Bslug%5D/page.tsx) · [Line 4 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/print-gallery/app/prints/%5Bslug%5D/page.tsx#L4-L6)

A file with a bracketed segment describes every detail page. The exporter enumerates the slugs from the same collection as the index.

### 3. Make a circular tour

[`app/prints/[slug]/page.tsx`](app/prints/%5Bslug%5D/page.tsx) · [Line 7 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/print-gallery/app/prints/%5Bslug%5D/page.tsx#L7-L11)

A missing slug returns 404. The remainder operation selects the next print and loops from the last one to the first. Each move is a regular link.

## Make it yours

Draw a seventh SVG and add its record to the collection. Update the printed edition counts and check that the last print links back to the first.

## Before you ship

The collection is public and fixed at build time. The links download original vector artwork included in the project. Only add files you intend to distribute.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm run export
```

Serve the contents of `dist/` at the root of a static site. Expect **HTML only** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/print-gallery.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/print-gallery/) · [MIT license](LICENSE)
