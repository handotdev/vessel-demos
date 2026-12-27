# Shipping console · Waybill

Create parcels, retry a request safely and handle a stale update.

**Deep dive** · Full React · Route handlers · Idempotency · ETags

[Desktop and phone previews](https://handotdev.github.io/vessel-demos/examples/shipping-api/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/shipping-api.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Create a parcel, retry the same request and check its ID. Advance the parcel to its next state.

## Read the code

### 1. Address an individual parcel

[`app/api/parcels/[id]/route.ts`](app/api/parcels/%5Bid%5D/route.ts) · [Line 4 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/shipping-api/app/api/parcels/%5Bid%5D/route.ts#L4-L10)

The folder captures the parcel ID. GET returns a representation with an ETag. PATCH validates the requested transition for that ID.

### 2. Remember the original response

[`lib/store.server.ts`](lib/store.server.ts) · [Line 37 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/shipping-api/lib/store.server.ts#L37-L46)

An idempotency key identifies a creation request. Repeating the same payload replays the saved receipt. Changing the payload while reusing the key returns HTTP 409.

### 3. Check a precondition

[`lib/store.server.ts`](lib/store.server.ts) · [Line 60 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/shipping-api/lib/store.server.ts#L60-L68)

The caller must include the current ETag in If-Match. A missing tag returns HTTP 428 and an outdated tag returns 412. Only the next stage is allowed.

## Make it yours

Try replaying the same POST after advancing a parcel. Compare the replayed receipt with a fresh GET. Repeat a PATCH with the old ETag to see the precondition fail.

## Before you ship

The API simulates shipments in SQLite. It calls no carrier. The collection and receipts are shared by all visitors. A real integration must scope idempotency keys to an authenticated customer and define a retention period.

The server creates SQLite files in `.data/`. Stop it and move that directory aside to start with fresh data. Set `DEMO_DATA_DIR` to change the location.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm start
```

The production server runs the same application as the development command with the built assets. Expect **Full React** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/shipping-api.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/shipping-api/) · [MIT license](LICENSE)
