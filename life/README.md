# Life (tier 1, headless)

Run: `bun life/life.ts <seed> <size|WxH> <steps> [out.json]`, for example `bun life/life.ts 7 64 5000 out.json`.

Output JSON has `counts` (live cells per step, index 0 is the initial grid) and `snapshots` at steps 100, 1000 and 5000 (rows of `#` and `.`). The grid wraps at the edges, and the initial grid is random with 30% density.

Tests: `bun test life`.

## Frontend

Start it with one command from the repo root:

    bun run life

Then open **http://localhost:3001/** (Game of Life) or **http://localhost:3001/lenia** (magnitude Life). Set PORT to change the port. Random seed shown on the page. Nothing else (not the dashboard on 3000) serves this view.

## Magnitude Life (tier 1.5, Lenia)

`life/lenia.ts`: cells hold 0–1, ring kernel R=13, μ=0.15, σ=0.015, dt=0.1 (see docs/research/magnitude-life.md). Headless: `bun life/lenia.ts <seed> <size|WxH> <steps> [out.json]` prints per-step `masses`. Browser: `/lenia` on `bun life/serve.ts`. Direct convolution, no FFT — keep grids ~128 or smaller.
