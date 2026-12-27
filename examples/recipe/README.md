# Recipe calculator · Sundays

Scale a citrus cake recipe while the story and instructions stay plain HTML.

**Start** · Isolated widget · Typed props · Static export

[Open live demo](https://handotdev.github.io/vessel-demos/play/recipe/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/recipe.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Double the number of servings. Check that every measured ingredient doubles, then reset the recipe.

## Read the code

### 1. Describe one batch

[`app/page.tsx`](app/page.tsx) · [Line 6 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/recipe/app/page.tsx#L6-L17)

Quantities are numbers and units are separate text. This lets the calculator multiply each quantity without parsing the ingredient name.

### 2. Give React one job

[`app/page.tsx`](app/page.tsx) · [Line 19 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/recipe/app/page.tsx#L19-L21)

The ingredient list accepts the loader’s return type. Local state counts whole cakes. The controls wait for hydration and limit the range to one through four.

### 3. Keep the method in HTML

[`app/page.tsx`](app/page.tsx) · [Line 101 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/recipe/app/page.tsx#L101-L103)

The article passes plain data into a single child. The paragraphs and illustration around it need no React state. Use the explain command to inspect the isolated widget.

## Make it yours

Add another measured ingredient to the loader. Make three cakes, check its amount and reset to one cake.

## Before you ship

Only the ingredient amounts change. Pan size, temperature and time refer to a single cake. Static export captures a public copy of the recipe.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm run export
```

Serve the contents of `dist/` at the root of a static site. Expect **Isolated widget** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/recipe.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/recipe/) · [MIT license](LICENSE)
