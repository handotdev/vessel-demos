# Issue tracker · Threadline

Organize 3,000 tickets per project with optimistic updates and conflict recovery.

**Deep dive** · Full React · Virtual lists · SQLite · Optimistic UI

[Desktop and phone previews](https://handotdev.github.io/vessel-demos/examples/issue-tracker/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/issue-tracker.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Move TR-1001, reload and check that the move stuck. Use pages to switch to server-side filtering.

## Read the code

### 1. Choose a loading strategy

[`lib/board.server.ts`](lib/board.server.ts) · [Line 98 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/issue-tracker/lib/board.server.ts#L98-L107)

The loader reads the project and view from the URL. The board can send all the records to a virtual list or narrow the result on the server for a paged view.

### 2. Render a small slice

[`app/page.tsx`](app/page.tsx) · [Line 22 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/issue-tracker/app/page.tsx#L22-L29)

The scroll container and estimated row height determine which tickets need elements. Virtualization reduces the number of rendered rows. The full view still transfers the records.

### 3. Detect simultaneous edits

[`lib/board.server.ts`](lib/board.server.ts) · [Line 174 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/issue-tracker/lib/board.server.ts#L174-L186)

Each update matches a version as well as an issue and team. An outdated edit affects zero rows, so the API sends HTTP 409 and the current record back to the editor.

## Make it yours

Change the virtual list’s overscan setting. Compare the number of rendered tickets with the total in the heading, then try the paged view with a search term.

## Before you ship

Each project starts with 3,000 generated issues in SQLite. Set DEMO_ISSUES before the first run to change that seed. Anyone with access to the demo can edit the board.

The server creates SQLite files in `.data/`. Stop it and move that directory aside to start with fresh data. Set `DEMO_DATA_DIR` to change the location.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm start
```

The production server runs the same application as the development command with the built assets. Expect **Full React** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/issue-tracker.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/issue-tracker/) · [MIT license](LICENSE)
