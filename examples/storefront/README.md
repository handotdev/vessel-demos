# Ceramics shop · Clay & Co.

Carry a shopping bag between pages and recalculate prices on the server.

**Build** · Full React · Shared layout · Dynamic routes · JSON API

[Desktop and phone previews](https://handotdev.github.io/vessel-demos/examples/storefront/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/storefront.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Add a Cove mug twice. In the bag, add one more to unlock free delivery. Place a demo order.

## Read the code

### 1. Keep the bag across pages

[`app/layout.tsx`](app/layout.tsx) · [Line 9 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/storefront/app/layout.tsx#L9-L20)

A shared layout owns the bag. It validates a stored copy after the first render, then gives collection, product and bag pages access through React context.

### 2. Work in cents

[`lib/catalog.ts`](lib/catalog.ts) · [Line 88 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/storefront/lib/catalog.ts#L88-L92)

A single function calculates the subtotal and delivery amount. Integer prices keep display rounding out of the calculation.

### 3. Check the order on the server

[`app/api/order/route.ts`](app/api/order/route.ts) · [Line 4 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/storefront/app/api/order/route.ts#L4-L14)

The browser submits product IDs and quantities. The route rejects invalid items and runs the quote again using the server’s own prices.

## Make it yours

Change the free delivery threshold in the quote function. Update the copy, then check one order just below the new threshold and one exactly on it.

## Before you ship

Orders return a fictional reference. The server takes no payment, reserves no stock and stores no order. The shopping bag uses this browser’s local storage.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm start
```

The production server runs the same application as the development command with the built assets. Expect **Full React** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/storefront.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/storefront/) · [MIT license](LICENSE)
