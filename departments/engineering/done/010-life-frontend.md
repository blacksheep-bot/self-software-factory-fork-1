# Life frontend

Source: human message, "Game needs a frontend."

## What

A browser view of the headless Life simulation in `life/life.ts`, served with `Bun.serve()` and an HTML import. Zero-player: the viewer watches, they don't control the simulation (see `docs/game-brief.md`).

- Render the grid on a canvas and step it on a timer.
- Show step count and live-cell count.
- Start from a random seed; show the seed.

## Done when

- One command (e.g. `bun life/serve.ts`) serves the page and the simulation animates.
- Rendering reuses `life/life.ts`, no duplicate rules.
- `bun test` still passes.
