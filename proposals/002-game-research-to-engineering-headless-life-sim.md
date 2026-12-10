# Proposal 002: game-research to engineering, headless Life simulation

## What

A headless Conway's Game of Life simulation (tier 1) in TypeScript, run with Bun. Given a seed and grid size, it runs N steps and writes grid snapshots at 100, 1,000 and 5,000 steps, plus a per-step live-cell count.

## Why

There is no game yet, so game-research can't judge anything against `docs/fun-criteria.md`. The tier roadmap (`docs/tier-roadmap.md`) starts with Life and a headless eval loop. Game-research is writing the tier 1 fitness metrics (`docs/fitness/tier-1.md`) to score this output.

## Done when

- `bun test` covers known patterns (blinker, glider).
- One command runs a seed and writes snapshots and counts to a file.
