# Ticket booth · After Hours

Pick a group size and print a sample pass for a lantern walk.

**Start** · Full React · Server loader · React state · Print CSS

[Open live demo](https://handotdev.github.io/vessel-demos/play/ticket-booth/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/ticket-booth.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Add a ticket. The total changes from $28 to $42. Preview a sample pass in the print dialog.

## Read the code

### 1. Start with public data

[`app/page.tsx`](app/page.tsx) · [Line 6 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/ticket-booth/app/page.tsx#L6-L9)

The loader supplies the event and price. Vessel renders the first page from that data. Prerendering is appropriate because every visitor gets the same event.

### 2. Turn on the controls

[`app/page.tsx`](app/page.tsx) · [Line 11 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/ticket-booth/app/page.tsx#L11-L13)

React keeps the count in this tab. useHydrated tells the controls when the page can handle clicks. The first render works before the browser has run the script.

### 3. Compute the total

[`app/page.tsx`](app/page.tsx) · [Line 58 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/ticket-booth/app/page.tsx#L58-L60)

Multiplying the loader price by the current count gives the total. A polite live region announces the change without moving focus.

## Make it yours

Change the price from 14 to 16 in the loader. Reload and check that two tickets cost $32, then add a third. Look at the print preview too.

## Before you ship

Printing creates a sample pass. There is no reservation, payment or stored customer information.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm run export
```

Serve the contents of `dist/` at the root of a static site. Expect **Full React** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/ticket-booth.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/ticket-booth/) · [MIT license](LICENSE)
