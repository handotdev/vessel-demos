# Caption checker · Subtext

Upload a small subtitle file and spot timing problems before a screening.

**Build** · HTML only · Multipart forms · File validation · Server action

[Desktop and phone previews](https://handotdev.github.io/vessel-demos/examples/captions/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/captions.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Use the included subtitle sample. Find the overlapping cue, fix its timestamp and upload the file again.

## Read the code

### 1. Accept a file in a native form

[`app/page.tsx`](app/page.tsx) · [Line 5 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/captions/app/page.tsx#L5-L15)

The multipart flag gives the action standard FormData with File objects. On success the redirect carries only a count. The query is informational and can be edited.

### 2. Validate the bytes

[`lib/check.ts`](lib/check.ts) · [Line 46 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/captions/lib/check.ts#L46-L64)

Require a single nonempty .vtt file no larger than 64 KiB. Decode strictly as UTF-8 before checking the text. A filename or MIME type alone cannot establish the contents.

### 3. Check the timing

[`lib/check.ts`](lib/check.ts) · [Line 25 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/captions/lib/check.ts#L25-L38)

Convert timestamps to integers and compare adjacent cues in milliseconds. Return the cue number and a fix when a time range overlaps or runs backwards.

## Make it yours

Edit the second cue in sample.vtt so it starts at 00:00:03.500. Upload the corrected file, then try a cue whose end comes before its start.

## Before you ship

This exercise accepts a narrow single-track WebVTT profile. Full WebVTT allows features such as overlapping cues, settings and identifiers that this checker flags. It never saves uploaded text.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm start
```

The production server runs the same application as the development command with the built assets. Expect **HTML only** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/captions.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/captions/) · [MIT license](LICENSE)
