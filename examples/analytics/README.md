# Sales dashboard · Pulse

Slice 50,000 visits by channel, inspect a day and export a report.

**Build** · Full React · Aggregation · URL filters · CSV export

[Desktop and phone previews](https://handotdev.github.io/vessel-demos/examples/analytics/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/analytics.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Filter to seven days, switch the chart to sales and download the filtered CSV.

## Read the code

### 1. Aggregate on the server

[`lib/stats.server.ts`](lib/stats.server.ts) · [Line 22 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/analytics/lib/stats.server.ts#L22-L27)

The query sets the reporting period and channel. The server turns individual visits into daily totals so the browser can draw the chart without receiving the raw events.

### 2. Cancel superseded reads

[`app/page.tsx`](app/page.tsx) · [Line 124 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/analytics/app/page.tsx#L124-L140)

Changing a filter aborts the earlier request. Its response cannot replace a more recent selection. The initial visit and later requests use the same report shape.

### 3. Download the visible range

[`app/report.csv/route.ts`](app/report.csv/route.ts) · [Line 2 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/analytics/app/report.csv/route.ts#L2-L10)

A file-like route serves a CSV attachment. It calls the same aggregate function with the selected filters, keeping the table and the download consistent.

## Make it yours

Add a period of 14 days to the list of supported periods. Filter by one sales channel and verify that the CSV contains a row for each of those days.

## Before you ship

The visit stream is seeded, fictional data held in server memory. DEMO_VISITS controls its size. For a real dashboard, aggregate in a database and authorize each report.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm start
```

The production server runs the same application as the development command with the built assets. Expect **Full React** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/analytics.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/analytics/) · [MIT license](LICENSE)
