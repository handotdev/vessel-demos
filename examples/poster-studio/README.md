# Poster studio · Cutout

Arrange a geometric print, undo a move and take home a vector file.

**Build** · Full React · SVG · Pointer events · Undo history

[Open live demo](https://handotdev.github.io/vessel-demos/play/poster-studio/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/poster-studio.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Select a shape, nudge it with an arrow key, undo the move and export your poster as SVG.

## Read the code

### 1. Represent one composition

[`lib/model.ts`](lib/model.ts) · [Line 26 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/poster-studio/lib/model.ts#L26-L30)

The current poster, its predecessors and its redo stack are separate arrays. A new edit retains up to 50 earlier snapshots and discards the abandoned future.

### 2. Finish a drag

[`app/page.tsx`](app/page.tsx) · [Line 63 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/poster-studio/app/page.tsx#L63-L70)

The drawing surface turns pointer coordinates into artwork coordinates. Finishing a drag commits the change once, so undo reverses a complete gesture.

### 3. Export a clean picture

[`lib/model.ts`](lib/model.ts) · [Line 58 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/poster-studio/lib/model.ts#L58-L66)

The model supplies the paths and fills for a standalone SVG. Selection handles and editing controls stay in the application.

## Make it yours

Add a colour to the palette. Apply it to a circle, undo, redo and inspect the fill in the exported SVG.

## Before you ship

Edits live in memory until the tab closes or reloads. Export saves a finished image. The app has no file importer or cloud storage.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm run export
```

Serve the contents of `dist/` at the root of a static site. Expect **Full React** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/poster-studio.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/poster-studio/) · [MIT license](LICENSE)
