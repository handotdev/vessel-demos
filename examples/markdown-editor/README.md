# Markdown notebook · Folio

Write in split view, recover a local draft and resolve competing edits.

**Deep dive** · Full React · Autosave · Markdown · Conflict recovery

[Desktop and phone previews](https://handotdev.github.io/vessel-demos/examples/markdown-editor/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/markdown-editor.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Edit the same draft in two tabs. Save one, then type in the other to see the conflict choices.

## Read the code

### 1. Save after a pause

[`app/page.tsx`](app/page.tsx) · [Line 57 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/markdown-editor/app/page.tsx#L57-L59)

The effect schedules a write after typing pauses. Cleanup cancels work that a later keystroke has superseded.

### 2. Check the revision

[`lib/notebook.server.ts`](lib/notebook.server.ts) · [Line 24 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/markdown-editor/lib/notebook.server.ts#L24-L30)

A conditional SQLite update rejects changes based on a stale copy. The API reports a conflict so the writer can choose which version to keep.

### 3. Recover a draft

[`lib/recovery.ts`](lib/recovery.ts) · [Line 35 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/markdown-editor/lib/recovery.ts#L35-L40)

A recovered draft has the original body and revision attached. Compare both against the server copy before reusing it so a reload cannot silently overwrite a newer edit.

## Make it yours

Increase the autosave delay from 450 to 1,500 milliseconds. Pause after an edit, reload before saving and check whether the draft can be restored.

## Before you ship

Everyone edits the same local document. Recovery is per tab and depends on available storage. Real collaboration also needs permissions, revision history and a merge policy.

The server creates SQLite files in `.data/`. Stop it and move that directory aside to start with fresh data. Set `DEMO_DATA_DIR` to change the location.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm start
```

The production server runs the same application as the development command with the built assets. Expect **Full React** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/markdown-editor.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/markdown-editor/) · [MIT license](LICENSE)
