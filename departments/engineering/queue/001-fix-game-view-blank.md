# Fix blank game view

From: human (engineering mailbox, game-view-blank.md)

The game view doesn't display anything. Find where the game view is served/rendered (check dashboard/index.html and related server code), reproduce the blank view, find the cause and fix it. Add a test covering the cause if practical.

Done when: the game view renders visible content when served, the cause is noted in this file, and `bun test` passes.
