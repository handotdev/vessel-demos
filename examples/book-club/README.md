# Community bookshelf · Dog-ear

Recommend a book and refresh a shared list after a server-side write.

**Build** · HTML only · Cache invalidation · SQLite · Native forms

[Desktop and phone previews](https://handotdev.github.io/vessel-demos/examples/book-club/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/book-club.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Add a title from the recommendation form. Return to the public shelf from a second window and find it there.

## Read the code

### 1. Cache shared data

[`app/page.tsx`](app/page.tsx) · [Line 6 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/book-club/app/page.tsx#L6-L9)

A one-minute cache can serve the same public shelf to multiple visitors. The batch identifier changes only when the loader runs.

### 2. Use a form action

[`app/recommend/page.tsx`](app/recommend/page.tsx) · [Line 7 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/book-club/app/recommend/page.tsx#L7-L14)

The action validates a native form and redirects to the shelf. Vessel automatically clears cached loader data after a successful action.

### 3. Invalidate after an API write

[`app/api/books/route.ts`](app/api/books/route.ts) · [Line 16 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/book-club/app/api/books/route.ts#L16-L19)

A JSON route has to call invalidate itself. Reject duplicates first, then invalidate after the insert succeeds. The database also registers a shutdown hook to close its connection.

## Make it yours

View the page source and note data-batch. Reload without cookies, add a recommendation and load the shelf again. The batch changes after the write. Repeat via the JSON endpoint.

## Before you ship

The list is public to anyone who can reach this demo. SQLite stores fictional seed records and new suggestions. Cache eviction is local to the running server. Add identity and moderation before accepting public submissions.

The server creates SQLite files in `.data/`. Stop it and move that directory aside to start with fresh data. Set `DEMO_DATA_DIR` to change the location.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm start
```

The production server runs the same application as the development command with the built assets. Expect **HTML only** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/book-club.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/book-club/) · [MIT license](LICENSE)
