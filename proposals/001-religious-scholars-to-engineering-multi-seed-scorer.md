# Proposal 001: religious-scholars → engineering — M1–M6 multi-seed scorer

Source: [conference minutes 2026-12-10](../conferences/2026-12-10-rs-gr/minutes.md), decision 2.

## Ask

Build a headless scorer that computes M1–M6 (defined in `docs/fitness/tier-1.md`) from snapshots at 100, 1,000 and 5,000 steps over 5 or more seeds. It should cover Life, Lenia and Wa-Tor (fold in `life/wator.ts` `analyse()`).

## Why

Today `life/eval.ts` only detects extinction. It can't see stagnation or takeover, which are failures under the project direction. This scorer becomes the gate for every tier.

## Done when

- One command prints per-seed and aggregate M1–M6 for a given tier.
- A blinker-only Life field fails M2, and a calm Wa-Tor equilibrium is flagged.
