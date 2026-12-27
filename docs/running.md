# Running the examples

## Choose a starting point

- **In a browser** open [the gallery](https://handotdev.github.io/vessel-demos/) and select **Live demos only**. These demos use their exported files and the browser. The gallery also shows screenshots and code for the projects that need a local server.
- **From a ZIP** extract the download first. In the directory containing `package.json`, run `npm ci`, then `npm run dev`. Each ZIP has its own README, license and lockfile.
- **From a clone** run `npm ci` once at the repository root. Keep the terminal there for the commands below. Workspaces share the dependency install. You can copy a single project out at any time.

Use a patched Node.js 24 release, or Node.js 22.24.0 or newer with npm 10+. The checked-in `.nvmrc` records the Node version used for verification. The first dependency install needs network access. The apps use local example data.

## Common commands

| From the repository root | Result |
| --- | --- |
| `npm run list` | Find a project by name and purpose. |
| `npm run dev -- trail-journal` | Start Vessel’s dev server. Try `/hikes/tarn`. |
| `npm run dev -- recipe --no-open --port 4100` | Choose a port and skip opening the browser. |
| `npm run build -- recipe` | Create a production build. Omit the name to build every project. |
| `npm start -- recipe` | Use the production build. Stop with Ctrl+C. |
| `npm run explain -- trail-journal /hikes/tarn` | Inspect the selected route after building. |
| `npm run export -- docs` | Write a static site to `examples/docs/dist/`. Omit the name to export every live example. |
| `npm run copy -- recipe ../my-cake` | Copy the app into a new directory. Existing folders are refused. |
| `npm run gallery` | Build and serve the whole gallery at a local project URL. |

When running a copied project by itself, omit the project name. For example, run `npm run build` followed by `npm start`.

## Server choices

Blood is the default HTTP listener on Apple silicon and glibc Linux on x64 or ARM64. The regular server also offers a Node listener, which uses the same build.

```sh
npm run dev -- ticket-booth --engine node --no-open
```

For a production run, first stop the development server.

```sh
npm run build -- train-board
npm start -- train-board --engine node
```

Use the framework’s regular server for forms, APIs and streams. A live demo’s `dist/` expects the root of a static site. To mount several exports together, see [the Pages builder](../tools/gallery.mjs).

## Reset a demo

- **SQLite** lives in the example’s ignored `.data/` directory. Stop the server and move this directory aside for a fresh run. Set `DEMO_DATA_DIR` to choose a separate location. Use an individual directory for each example.
- **Browser storage** belongs to an origin. Use a different port or a fresh browser profile to isolate trials. Clearing site data removes the local bag, recovery data, sessions and service workers for that origin.
- **Offline pantry** needs a production build on localhost or HTTPS. Visit `/stock` online and wait for **Offline copy ready**. Simulate offline in browser developer tools, change a count and reload `/stock`. Restore the connection when finished. Use a dedicated port.
- **Live voting** needs two separate browser profiles or a normal and a private window. Two ordinary tabs can share one voter cookie.
- **Streaming** can be buffered by a proxy. Check the local train board directly and compare the first response chunk with the completed document.

## When something goes wrong

| Symptom | Check |
| --- | --- |
| A command can’t find Vessel | Confirm the directory and run `npm ci` where the lockfile lives. |
| The port is in use | Pass `--port 0` to ask the operating system for an available port. Use the URL printed by Vessel. |
| A copied app starts with a blank database | Copies include the source and seed logic. User data is excluded. |
| A static site has missing assets | Serve the exported directory over HTTP at the site root. Opening a file directly from disk bypasses URL routing. |
| A test can’t find a browser | Run `npx playwright install chromium` from the repository root. On a fresh Linux runner include `--with-deps`. |

[Return to the directory](../README.md#directory)
