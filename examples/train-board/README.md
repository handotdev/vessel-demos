# Train departures · Meridian

See the timetable first, then watch platforms arrive on a slower connection.

**Build** · Full React · Suspense · HTML streaming · Cancellation

[Desktop and phone previews](https://handotdev.github.io/vessel-demos/examples/train-board/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/train-board.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Refresh and watch the platform assignments fill in. Switch to the disrupted feed and retry it.

## Read the code

### 1. Separate the two reads

[`app/page.tsx`](app/page.tsx) · [Line 24 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/train-board/app/page.tsx#L24-L28)

Return the timetable and a top-level promise for the platform assignments. Waiting for that promise here would delay the first part of the page.

### 2. Keep slow work cancellable

[`app/page.tsx`](app/page.tsx) · [Line 18 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/train-board/app/page.tsx#L18-L22)

The timer stands in for a network request. Passing the request signal allows the work to stop when the visitor leaves. A disrupted feed resolves to a value the UI can explain.

### 3. Reveal a platform

[`app/page.tsx`](app/page.tsx) · [Line 30 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/train-board/app/page.tsx#L30-L39)

React reads the promise inside a Suspense boundary. Each slot shows a placeholder while the lookup runs and a platform number or a staff referral when it finishes.

## Make it yours

Raise the delay to three seconds. Reload with the network panel open, then switch to the disrupted feed. Observe which parts of the page still arrive immediately.

## Before you ship

The station feed is simulated. The first document uses streaming and needs JavaScript to reveal each result. A buffering proxy can hide the benefit. Use the regular server.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm start
```

The production server runs the same application as the development command with the built assets. Expect **Full React** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/train-board.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/train-board/) · [MIT license](LICENSE)
