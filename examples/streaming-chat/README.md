# Streaming chat · Scout

Ask a local travel guide for ideas, stop a reply and try again.

**Build** · Full React · Response streams · AbortController · Local fixture

[Desktop and phone previews](https://handotdev.github.io/vessel-demos/examples/streaming-chat/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/streaming-chat.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Ask for coffee, stop the reply and retry. The local guide finishes the answer without an API key.

## Read the code

### 1. Prepare a repeatable reply

[`lib/answers.server.ts`](lib/answers.server.ts) · [Line 26 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/streaming-chat/lib/answers.server.ts#L26-L28)

A small lookup finds a scripted answer. Splitting it into pairs of words creates a repeatable stream for testing and teaching.

### 2. Produce text on demand

[`app/api/chat/route.ts`](app/api/chat/route.ts) · [Line 32 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/streaming-chat/app/api/chat/route.ts#L32-L48)

The route writes UTF-8 chunks as the reader asks for them. Cancelling closes the timer and releases work. The GET endpoint exposes counts for the test.

### 3. Read without splitting characters

[`app/page.tsx`](app/page.tsx) · [Line 47 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/streaming-chat/app/page.tsx#L47-L54)

TextDecoderStream keeps partial UTF-8 characters together across network chunks. The browser updates the active reply as new text arrives.

## Make it yours

Add a scripted answer for the word museum. Ask for it, stop the response after a few words and retry. Check that the retry replaces the partial answer.

## Before you ship

Replies come from a local phrase list. The demo calls no language model, stores no transcripts on the server and uses no paid credentials.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm start
```

The production server runs the same application as the development command with the built assets. Expect **Full React** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/streaming-chat.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/streaming-chat/) · [MIT license](LICENSE)
