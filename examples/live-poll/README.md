# Live voting · Show of Hands

Cast and change votes while everyone sees the count update.

**Deep dive** · Full React · Server-sent events · SQLite · Reconnects

[Desktop and phone previews](https://handotdev.github.io/vessel-demos/examples/live-poll/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/live-poll.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Open a private window alongside your first one. Vote in both windows, then change a vote. The total stays the same.

## Read the code

### 1. Replace a vote in one transaction

[`lib/store.server.ts`](lib/store.server.ts) · [Line 38 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/live-poll/lib/store.server.ts#L38-L48)

The voter ID is unique. Changing a choice updates that row. A revision counter advances only when the data changed.

### 2. Send fresh revisions

[`app/api/poll/route.ts`](app/api/poll/route.ts) · [Line 38 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/live-poll/app/api/poll/route.ts#L38-L50)

The server-sent event carries a revision and the totals. A slow reader is disconnected instead of accumulating a queue. A new connection always begins with a snapshot.

### 3. Release subscriptions

[`app/api/poll/route.ts`](app/api/poll/route.ts) · [Line 53 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/live-poll/app/api/poll/route.ts#L53-L69)

A timer closes quiet streams after 6.5 seconds. Disconnecting also removes the listener. EventSource reconnects and receives any totals it missed.

## Make it yours

Open a private window beside the first one and change a vote during a reconnect. Check that both windows settle on the same total and the old choice loses one vote.

## Before you ship

A cookie represents a browser. Clearing it allows a new vote. Streams are deliberately short lived. A production poll needs an identity policy and coordination across server instances.

The server creates SQLite files in `.data/`. Stop it and move that directory aside to start with fresh data. Set `DEMO_DATA_DIR` to change the location.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm start
```

The production server runs the same application as the development command with the built assets. Expect **Full React** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/live-poll.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/live-poll/) · [MIT license](LICENSE)
