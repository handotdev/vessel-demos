# City explorer · Common Ground

Explore a fictional city with 480 places, local search and a hand-drawn map.

**Build** · Full React · SVG map · Server data · Keyboard controls

[Open live demo](https://handotdev.github.io/vessel-demos/play/city-map/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/city-map.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Filter to parks, select a place and zoom in. Reset the view to find the river again.

## Read the code

### 1. Prepare the city

[`app/page.tsx`](app/page.tsx) · [Line 7 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/city-map/app/page.tsx#L7-L10)

The loader returns the same generated public places on every export. The map needs no tiles, geocoding API or external requests.

### 2. Clamp the viewport

[`lib/geo.ts`](lib/geo.ts) · [Line 6 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/city-map/lib/geo.ts#L6-L15)

The view stores its center and zoom. Clamping the center keeps the viewport inside the drawn area whether a pointer or a key moved it.

### 3. Coordinate map and list

[`app/page.tsx`](app/page.tsx) · [Line 127 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/city-map/app/page.tsx#L127-L131)

Choosing an item recenters the diagram. The searchable, paginated place list provides an alternative to finding small points on the map.

## Make it yours

Move the starting view in the geometry module. Zoom, pan with the keyboard and press Fit city to check the reset behavior.

## Before you ship

All places are fictional. Every point is sent to the page. For a much larger map, return only the points in the visible bounds and aggregate distant markers.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm run export
```

Serve the contents of `dist/` at the root of a static site. Expect **Full React** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/city-map.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/city-map/) · [MIT license](LICENSE)
