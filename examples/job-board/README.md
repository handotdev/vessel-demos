# Job directory · Studio List

Search 5,000 listings with real URLs, pagination and a public data cache.

**Start** · HTML only · GET forms · Cached loaders · Pagination

[Desktop and phone previews](https://handotdev.github.io/vessel-demos/examples/job-board/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/job-board.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Search for designer, change the sort order, follow a job link and use Back to restore your search.

## Read the code

### 1. Use a regular GET form

[`app/page.tsx`](app/page.tsx) · [Line 17 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/job-board/app/page.tsx#L17-L27)

The query string contains the filters and order. The browser navigates to that address when the visitor submits the search. Reloads, bookmarks and Back work without a client router.

### 2. Constrain the query

[`lib/directory.server.ts`](lib/directory.server.ts) · [Line 62 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/job-board/lib/directory.server.ts#L62-L76)

The server trims the search, validates the city, chooses the sort and clamps the page number. It returns the current slice and generates links for related pages.

### 3. Keep a route back

[`lib/directory.server.ts`](lib/directory.server.ts) · [Line 98 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/job-board/lib/directory.server.ts#L98-L102)

The detail loader checks the ID and preserves the search string in its return link. Both page loaders cache public results for sixty seconds.

## Make it yours

Change the number of results per page. Keep the page count and slice boundaries consistent. Test an empty result, the last page and a return trip from a role.

## Before you ship

The default dataset has 5,000 fictional listings. Set DEMO_JOBS before starting the server to change its size. Cache only public data and keep visitor-specific information out of shared results.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm start
```

The production server runs the same application as the development command with the built assets. Expect **HTML only** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/job-board.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/job-board/) · [MIT license](LICENSE)
