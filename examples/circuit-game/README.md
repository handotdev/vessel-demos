# Circuit puzzle · Switchyard

Rotate track tiles to connect two terminals and solve three original puzzles.

**Build** · Full React · Game state · Keyboard play · Graph traversal · CSS Modules

[Open live demo](https://handotdev.github.io/vessel-demos/play/circuit-game/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/circuit-game.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Rotate the tiles until the signal reaches the opposite terminal. Try the next board or replay the first.

## Read the code

### 1. Encode four directions

[`lib/board.ts`](lib/board.ts) · [Line 5 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/circuit-game/lib/board.ts#L5-L7)

The low four bits represent north, east, south and west. A left shift rotates the ports and the high bit wraps back to north.

### 2. Trace power through the board

[`lib/board.ts`](lib/board.ts) · [Line 8 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/circuit-game/lib/board.ts#L8-L26)

Visit a tile only if the neighboring track has a matching entrance. The set prevents loops, while the column checks prevent a jump across the edge of the grid.

### 3. Render the game from state

[`app/page.tsx`](app/page.tsx) · [Line 36 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/circuit-game/app/page.tsx#L36-L43)

The component derives powered tracks, winning state and hints from the current tiles. Native buttons provide the same move to mouse, touch and keyboard users.

## Make it yours

Add a board with a different route. Start at the left edge, step between neighboring cells and finish on the right edge. Check that the hint solver can complete the board.

## Before you ship

Each rotation is local component state. Reloading restarts the puzzle. Multiple paths may work. Hints follow one authored solution.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm run export
```

Serve the contents of `dist/` at the root of a static site. Expect **Full React** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/circuit-game.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/circuit-game/) · [MIT license](LICENSE)
