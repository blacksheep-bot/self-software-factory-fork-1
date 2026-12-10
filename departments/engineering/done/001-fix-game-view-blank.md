# Fix blank game view

From: human (engineering mailbox, game-view-blank.md)

The game view doesn't display anything. Find where the game view is served/rendered (check dashboard/index.html and related server code), reproduce the blank view, find the cause and fix it. Add a test covering the cause if practical.

Done when: the game view renders visible content when served, the cause is noted in this file, and `bun test` passes.

## Cause (ada)

Frontend code is fine: it draws cells when run against a stub DOM (`life/frontend.test.ts`). The problem was ports. `life/serve.ts` and `dashboard/server.ts` both defaulted to port 3000. With the dashboard running, the game server couldn't start, or the browser showed the dashboard instead of the game.

Fix: the dashboard now also serves the game at `/life`, linked from its header. `life/serve.ts` defaults to port 3001.
