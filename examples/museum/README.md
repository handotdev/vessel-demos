# Museum guide · Forma

Walk a design exhibition in English and Spanish with links you can share.

**Start** · HTML only · Localization · Nested routes · Static export

[Open live demo](https://handotdev.github.io/vessel-demos/play/museum/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/museum.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Open the first object label and switch languages. The link keeps you on the same object.

## Read the code

### 1. Enumerate language and object pairs

[`app/[lang]/[slug]/page.tsx`](app/%5Blang%5D/%5Bslug%5D/page.tsx) · [Line 4 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/museum/app/%5Blang%5D/%5Bslug%5D/page.tsx#L4-L6)

Two bracketed folders capture the language and the object. Expanding two languages across three objects gives six detail pages.

### 2. Read typed parameters

[`app/[lang]/[slug]/page.tsx`](app/%5Blang%5D/%5Bslug%5D/page.tsx) · [Line 7 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/museum/app/%5Blang%5D/%5Bslug%5D/page.tsx#L7-L9)

The type names both route parameters. The collection lookup rejects unknown objects or languages before selecting the translated text.

### 3. Preserve the visitor’s place

[`lib/collection.server.ts`](lib/collection.server.ts) · [Line 58 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/museum/lib/collection.server.ts#L58-L72)

The language link changes only the first segment. The next-object link changes only the second. Both are normal links that work with scripting disabled.

## Make it yours

Add a fourth lamp with a shared slug, an illustration and labels in both languages. Update the displayed object count and verify that each translation points to the right lamp.

## Before you ship

This is an imagined exhibition. Translations are authored alongside the data. The implementation keeps object IDs stable across languages and sets the content language on the main element.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm run export
```

Serve the contents of `dist/` at the root of a static site. Expect **HTML only** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/museum.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/museum/) · [MIT license](LICENSE)
