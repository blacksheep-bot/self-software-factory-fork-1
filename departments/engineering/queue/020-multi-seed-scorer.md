# Proposal 001: religious-scholars → engineering — M1–M6 multi-seed scorer

Source: [conference minutes 2026-12-10](../conferences/2026-12-10-rs-gr/minutes.md), decision 2.

## Ask

Build a headless scorer that computes M1–M6 (defined in `docs/fitness/tier-1.md`) from snapshots at 100, 1,000 and 5,000 steps over 5 or more seeds. It should cover Life, Lenia and Wa-Tor (fold in `life/wator.ts` `analyse()`).

## Why

Today `life/eval.ts` only detects extinction. It can't see stagnation or takeover, which are failures under the project direction. This scorer becomes the gate for every tier.

## Done when

- One command prints per-seed and aggregate M1–M6 for a given tier.
- A blinker-only Life field fails M2, and a calm Wa-Tor equilibrium is flagged.

## Progress

- Step 1 (ada): `bun life/score.ts <tier> [seeds] [size]` prints per-seed and aggregate M1, M2, M3, M5 for Life. Test: blinker fails M2 at tier 1.5. 
- Step 2 (ada): M4 added — per-seed `crashes` [100–1k, 1k–5k] and `depth`, aggregate M4 gate (tier 1.5: ≥2 late crashes on ≥3 seeds). `peaks()` got a `drop` param. Test: blinker has no crashes, fails M4 at 1.5.
- Step 3 (ada): M6 added — exported `m6(cells, max, eps)` (10-bin entropy of live magnitudes ÷ log 10), gate ≥0.5 at tier 1.5. Binary Life scores 0 → fails. Test in score.test.ts.
- Left: Lenia and Wa-Tor adapters (calm Wa-Tor equilibrium must be flagged).
