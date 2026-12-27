# Contributing a Vessel demo

A good example teaches one recognizable technique through a useful task. Start with the interaction you want a reader to try. Give it a success state and an interesting failure case. Show the tradeoff in the guide.

## Work locally

Use Node.js 24 and npm 10+. From the repository root, install the locked dependencies and a test browser.

```sh
npm ci
npx playwright install chromium
npm run dev -- ticket-booth
```

Stop the dev server before checking the production build. Use a separate terminal for commands that need the server running.

## Add an example

1. Choose a short URL-friendly folder name under `examples/`. Start from a similar example’s source, `package.json`, `tsconfig.json`, `vessel.config.json`, `.gitignore` and `LICENSE`. Rename the package to `@vessel-demos/your-name`. Do not copy build output, databases or dependency directories.
2. Keep the project self-contained. Import only local files and declared dependencies. Use original or appropriately licensed assets. Keep outside requests, user data, secrets and API keys out of the examples. Label simulated services and accounts clearly.
3. Add the project to [catalog.json](catalog.json). Use a route that demonstrates the intended technique. The `live` flag means a static export can be mounted under the gallery’s project path. An example that needs a server can still have an HTML-only page.
4. Run `npm install` at the root. Inside your new example run `npm install --workspaces=false --package-lock-only --ignore-scripts` to produce its own lockfile. Run `npm run build` and `npm run explain -- /` in that folder. Set an intentional initial JavaScript budget. Use the path from the catalog for nested routes.
5. Write a browser exercise in `test/flows/your-name.mjs`. Export `task` for desktop and phone. Use `ready` to wait for an actual readiness signal, `more` for additional desktop interactions, `native` to check the no-script path and `probe` for server assertions. Look at [the booking flow](test/flows/studio-booking.mjs) and [the recipe flow](test/flows/recipe.mjs). Add focused unit tests for nontrivial logic.
6. Add three steps, one small experiment and a production limitation to [guides.json](guides.json). Each `at` marker matches the beginning of a trimmed source line. Add `lines` for an explicit range, or let the scanner stop at a closing brace with matching indentation. The gallery and READMEs use the same passages.
7. Format first, then regenerate the guides and previews. Review the desktop and phone screenshots. Run the isolated install test and check both the gallery and the download.

```sh
npm run format
npm run docs
npm run screenshots -- ticket-booth
npm run test:standalone -- ticket-booth
npm run verify
npm run gallery:build
npm run gallery:test
```

Use your own example name in the first two targeted checks. Run `npm run gallery:test -- --capture` after a deliberate change to the README gallery image. Only the JPG previews and documentation are checked in. Generated sites, dependencies, SQLite files and runtime state stay local.

## What the checks cover

- `npm run check` type-checks every app and the gallery. It checks lockfile metadata, guides, local links, screenshots, licenses and catalog coverage.
- `npm test` runs the Node tests. The suite includes a solver, CSV parsing, draft recovery, copy boundaries and data aggregation.
- `npm run test:browser` builds real production apps, starts each on loopback with isolated temporary storage and drives its task at two viewport sizes. It checks broken assets, page errors, external requests, overflow and selected automated WCAG 2.0 and 2.1 A/AA rules on initial views. Automated scans can miss problems. Try the entire flow with the keyboard, zoom and a screen reader.
- `npm run test:standalone` creates the same ZIPs as the gallery, extracts each outside the workspace, installs from its lockfile, type-checks and builds.
- `npm run gallery:test` checks every static HTML page’s local links, validates the downloads byte for byte, exercises gallery controls and runs each live example at the Pages path.

## Extra coverage

```sh
npx playwright install firefox webkit
npm run test:browser -- --browser=firefox
npm run test:browser -- --browser=webkit
npm run test:browser -- --node
```

Use `--built` to reuse a production build when only the checks changed. Do not run two builds for the same example concurrently.

## Submitting changes

Include the user task, the relevant routes, how you tested them and what is intentionally simulated. The project uses the [MIT license](LICENSE). Keep contributions suitable for public copying. Pull requests run read-only checks. A successful main-branch build publishes the static site to GitHub Pages.
