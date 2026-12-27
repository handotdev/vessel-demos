# Workshop booking · Wheelhouse

Book the last seat in a pottery class using a form that works without JavaScript.

**Build** · HTML only · Native forms · SQLite · Server actions

[Desktop and phone previews](https://handotdev.github.io/vessel-demos/examples/studio-booking/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/studio-booking.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Book Throw a bowl, reload and cancel. A second browser can only book the seat after you release it.

## Read the code

### 1. Use the same route for reading and writing

[`app/page.tsx`](app/page.tsx) · [Line 3 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/studio-booking/app/page.tsx#L3-L8)

Vessel calls load for the schedule. A native form POST reaches action with parsed fields, request headers and a place to set response headers.

### 2. Make the database decide

[`lib/slots.server.ts`](lib/slots.server.ts) · [Line 70 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/studio-booking/lib/slots.server.ts#L70-L78)

The slot has a primary key and the owner has a unique constraint. An insert that conflicts changes zero rows. Two requests racing for the same seat cannot both succeed.

### 3. Identify the returning visitor

[`lib/request.server.ts`](lib/request.server.ts) · [Line 11 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/studio-booking/lib/request.server.ts#L11-L14)

The server sets the opaque ID in a cookie. Cancellation matches both the requested slot and that ID, so a different browser cannot cancel the seat by naming the slot.

## Make it yours

Add an afternoon session with a new slot ID. Try reserving that seat from two private windows and inspect the response to the losing request.

## Before you ship

Each browser gets a demo ownership cookie. Losing the cookie leaves the reservation in the local database. Real bookings need verified accounts or a recovery process.

The server creates SQLite files in `.data/`. Stop it and move that directory aside to start with fresh data. Set `DEMO_DATA_DIR` to change the location.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm start
```

The production server runs the same application as the development command with the built assets. Expect **HTML only** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/studio-booking.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/studio-booking/) · [MIT license](LICENSE)
