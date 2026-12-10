# Life (tier 1, headless)

Run: `bun life/life.ts <seed> <size|WxH> <steps> [out.json]`, for example `bun life/life.ts 7 64 5000 out.json`.

Output JSON has `counts` (live cells per step, index 0 is the initial grid) and `snapshots` at steps 100, 1000 and 5000 (rows of `#` and `.`). The grid wraps at the edges, and the initial grid is random with 30% density.

Tests: `bun test life`.

## Frontend

`bun life/serve.ts` serves an animated view at http://localhost:3000 (set PORT to change). Random seed shown on the page.
