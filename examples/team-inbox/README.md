# Team inbox · Daylight

Switch fictional accounts and enforce team and reply permissions on the server.

**Deep dive** · Full React · Session cookies · Roles · Action forms

[Desktop and phone previews](https://handotdev.github.io/vessel-demos/examples/team-inbox/) · [Download ZIP](https://handotdev.github.io/vessel-demos/download/team-inbox.zip) · [All examples](https://handotdev.github.io/vessel-demos/)

## Run it

Use Node.js 24 and npm 10 or newer. Open a terminal in this folder after unpacking the ZIP or copying the example.

```sh
npm ci
npm run dev
```

Open the URL printed by Vessel. Pass `-- --no-open` to the dev command to skip opening a browser.

## Try this

Write a reply as Mara, then switch to Pax. The same inbox becomes read-only.

## Read the code

### 1. Resolve the demo account

[`lib/inbox.server.ts`](lib/inbox.server.ts) · [Line 72 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/team-inbox/lib/inbox.server.ts#L72-L80)

The cookie contains an opaque session key. The server looks up the account and expiry in SQLite. An invalid or expired key falls back to the read-only account.

### 2. Filter before returning data

[`lib/inbox.server.ts`](lib/inbox.server.ts) · [Line 81 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/team-inbox/lib/inbox.server.ts#L81-L89)

The loader selects only the active team’s tickets, then looks up the requested ticket within that list. A ticket from a different team gets a 404 response.

### 3. Enforce writes independently

[`lib/inbox.server.ts`](lib/inbox.server.ts) · [Line 120 on GitHub](https://github.com/handotdev/vessel-demos/blob/main/examples/team-inbox/lib/inbox.server.ts#L120-L127)

The action resolves the actor again, checks write permission and verifies the ticket’s team. Removing the reply control alone would leave the server endpoint writable.

## Make it yours

Switch between the North and South teams. Copy a North ticket URL, open it as Lin and observe the missing-ticket response. Switch to Pax and check the read-only view.

## Before you ship

The account picker deliberately lets visitors impersonate fictional staff. A fresh browser starts as Mara. This is a permissions exercise. Replace the picker with real authentication before handling any private data.

The server creates SQLite files in `.data/`. Stop it and move that directory aside to start with fresh data. Set `DEMO_DATA_DIR` to change the location.

## Verify the build

```sh
npm run check
npm run build
npm run explain -- /
npm start
```

The production server runs the same application as the development command with the built assets. Expect **Full React** for `/`.

[Browser test](https://github.com/handotdev/vessel-demos/blob/main/test/flows/team-inbox.mjs) · [Gallery walkthrough](https://handotdev.github.io/vessel-demos/examples/team-inbox/) · [MIT license](LICENSE)
