# CSV importer · Tally

Review a statement locally and separate valid rows from duplicates and errors.

**Build** · Full React · Local files · Validation · Papa Parse

[Open live demo](https://handotdev.github.io/vessel-demos/play/csv-import/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/csv-import.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Load the sample statement and import the ready rows. Review the rows that need attention.

## Read the code

### 1. Read a local file

[`app/page.tsx`](app/page.tsx) · [Line 43 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/csv-import/app/page.tsx#L43-L54)

The file input supplies a browser File. Check size first and read the file as text. The example sends no file to a server.

### 2. Validate rows before importing

[`lib/reconcile.ts`](lib/reconcile.ts) · [Line 26 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/csv-import/lib/reconcile.ts#L26-L37)

Papa Parse handles commas inside quotes. The importer checks the exact column order and row count, then builds a set of references already in the ledger.

### 3. Keep invalid rows for review

[`app/page.tsx`](app/page.tsx) · [Line 55 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/csv-import/app/page.tsx#L55-L59)

Only valid entries move to the ledger. Flagged rows remain visible for correction. Loading the same file again checks it against the updated ledger.

## Make it yours

Add a row whose vendor includes a comma and wrap the vendor in double quotes. Import that row twice. The second pass should flag its reference as a duplicate.

## Before you ship

The ledger lasts until a reload. Files are parsed in the browser. The demo limits file size and row count. If you add a persistence endpoint, repeat validation on the server.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm run export
```

Serve the contents of `dist/` at the root of a static site. Expect **Full React** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/csv-import.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/csv-import/) · [MIT license](LICENSE)
