# Reading a Vessel build

A site can start with HTML and still have very different amounts of work left for the browser. Compare three pages before tackling a dashboard.

| Example | What the server produces | What the browser does |
| --- | --- | --- |
| [Print archive](../examples/print-gallery/) | Six print pages and a collection index | Displays HTML and follows links. No initial JavaScript. |
| [Recipe](../examples/recipe/) | An article, an illustration and initial ingredient amounts | Runs the servings calculator. The rest stays HTML. |
| [Ticket booth](../examples/ticket-booth/) | An initial group size, price and event details | React hydrates the page, which connects event handlers to the rendered controls. |

## Reproduce a comparison

```sh
npm run build -- print-gallery recipe ticket-booth trail-journal
npm run explain -- recipe
npm run explain -- trail-journal /hikes/tarn
```

To see the machine-readable report for any example, run the framework CLI in that project’s workspace.

```sh
npm run build -- trail-journal
npm run explain --workspace=examples/trail-journal -- /hikes/tarn --json
```

The gallery uses `vessel explain <route> --json` after an export for live sites or a production build for local apps. The routes come from [catalog.json](../catalog.json). The fields used are `build.browser.mode` and `build.browser.wireBytesWithGzip`. [The build script](../tools/gallery.mjs) publishes the exact number in [examples.json](https://handotdev.github.io/vessel-demos/examples.json). The [comparison page](https://handotdev.github.io/vessel-demos/compare/) divides by 1,024 to show KiB.

## Two experiments

**Compare one site’s routes.** Run `npm run explain -- trail-journal /`, then repeat for `/hikes/tarn`. The index is plain HTML. The story adds a React widget. Isolating the widget reduces the amount of page code that needs hydration, but the browser still downloads the widget runtime.

**Test a delivery change.** In a copy of the print archive, change a plain stylesheet import to a CSS Module with a binding used in JSX. Run the build again. On the pinned alpha, that change can move the whole page to full React and trip the zero-byte limit. To inspect the new bundle, temporarily raise the limit in the copy’s `vessel.config.json` and rebuild. The [circuit puzzle](../examples/circuit-game/) demonstrates CSS Modules on an interactive route.

## Keep a budget

Each project declares a maximum size for initial JavaScript in `vessel.config.json`. These are example-specific limits. The HTML-only routes use zero. The trail journal sets separate limits for the index and the interactive article. The build fails when a route exceeds its budget. Inspect the new imports with `npm run explain` before changing a limit.

## What the number leaves out

Zero initial JavaScript still leaves HTML, fonts, images, stylesheets and server work. A virtual list can render a small number of elements while transferring thousands of records. Compare the issue tracker’s two views with the browser’s Network and Performance panels open.

For a fairer timing experiment, use the same dataset, production build, route, browser, device profile and network conditions. Separate cold starts from repeated navigations. Record multiple runs and report the median along with the slowest runs. Look at time to first byte, the largest visible content paint, interaction latency and bytes transferred by type. Compare variants of the same task. The different apps in this gallery serve different purposes.

[How to run the examples](running.md) · [Return to the directory](../README.md#directory)
