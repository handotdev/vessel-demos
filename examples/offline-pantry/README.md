# Offline pantry · Larder

Update a shopping list through a network outage and an offline reload.

**Deep dive** · Full React · Service worker · IndexedDB · Offline UI

[Desktop and phone previews](https://handotdev.github.io/vessel-demos/examples/offline-pantry/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/offline-pantry.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run build
npm start
```

Open the printed URL and visit `/stock` and wait for **Offline copy ready**. Use a production build to exercise the worker.

## Try this

Use a production build. Wait for Offline copy ready, disconnect, change a count and reload.

## Read the code

### 1. Open the local store

[`lib/storage.ts`](lib/storage.ts) · [Line 10 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/offline-pantry/lib/storage.ts#L10-L20)

IndexedDB keeps stock between visits. The initial database upgrade creates storage and loads the example ingredients.

### 2. Cache the page dependencies

[`lib/storage.ts`](lib/storage.ts) · [Line 51 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/offline-pantry/lib/storage.ts#L51-L67)

Registration is scoped to the stock page. The browser lists the JavaScript and CSS resources it used, then sends the local asset paths to the worker.

### 3. Choose the offline response

[`public/larder-worker.js`](public/larder-worker.js) · [Line 30 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/offline-pantry/public/larder-worker.js#L30-L50)

The worker handles the stock document and matching same-origin build assets. It prefers the network for navigation and falls back to the stored document when offline.

## Make it yours

After the offline copy is ready, disconnect and add an ingredient. Reload /stock while still offline and compare its count with the shopping list.

## Before you ship

Use a production build on localhost or HTTPS. Reload the exact /stock URL. The service worker does not cache the redirect from /. Clear this origin’s site data to reset the list and worker. Changes stay on this device.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /stock
npm start
```

The production server runs the same application as the development command with the built assets. Expect **Full React** for `/stock`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/offline-pantry.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/offline-pantry/) · [MIT license](LICENSE)
