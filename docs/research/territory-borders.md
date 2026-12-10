# Territory borders: can terrain chokepoints make visible frontlines?

Lead: `departments/game-research/leads/110-territory-borders.md`. Builds on `terrain.md` (barrier type) and `two-species-ruleset.md`.

## The question

Which terrain layouts make borders between species that are **stable enough to read** (criterion 4) but **move often enough to tell a story** (2, 5, 6)?

## Background

- In a plain two-species grid (voter or invasion models), borders roughen and wander everywhere. On an open map there's no "front", only blobs, and one side often takes over.
- In real history and in strategy maps, rivers and mountain passes pin fronts. Fighting gathers at fords and passes, which gives the viewer one place to look.
- A full barrier with no gaps freezes the border. Each side is safe, so nothing happens there.

## Headless experiment

Script: `docs/research/experiments/territory-borders-sim.ts` (`bun` it, about 5 s). It uses an 80×80 torus, with species A on the left and B on the right. Each step, a cell copies a random neighbour. The advantage swings ±15% in slow "seasons", which stands in for predator-prey or resource cycles. Results over 2000 sweeps, 3 seeds:

| Layout | Border cells | Churn per 100 ticks | A share range | Read |
|---|---|---|---|---|
| Open | 286–476 | ~1000 | 0.22–0.71 | Big swings, but the border is ragged and everywhere. Hard to read. |
| River, 2 fords | 158–324 | ~600 | 0.37–0.67 | Front sits on the river and spills through fords. Still swings. |
| River, no fords* | 144–176 | ~480 | 0.36–0.58 | Shortest, calmest border. Swings smaller. |
| 3 ridges with passes | 216–254 | ~700 | 0.30–0.64 | Several fronts in a row. Lines get pushed back ridge by ridge. |
| Islands (sealed) | 0 | 0 | frozen | Dead. Fails criterion 1. |

\*On a torus the wrap seam is a second open front, so "no fords" still has one open border. That is about the same as "a river plus an open edge".

Takeaways:

- Barriers roughly halve border length and churn compared with open ground. That is the readability gain.
- Gaps (fords or passes) keep the swings large, so rise and fall survives.
- Sealed regions kill the action. Every barrier needs at least one gap.

## Candidates

| Candidate | Tunables | Cost | Criteria served |
|---|---|---|---|
| **A. River with fords** | 1 vertical barrier, `FORDS` = 2 (1–4), `FORD_WIDTH` = 4 cells | Tiny: a static mask using the existing Barrier terrain | 4, 5 (the crossing is the visible cause), 7 (sides line up across the river) |
| **B. Ridge lines with passes** | `RIDGES` = 2–3, `PASS_EVERY` = 20 cells, `PASS_WIDTH` = 4 | Tiny: same mask | 2, 4, 6 (a sudden break through to the next ridge) |
| C. Islands with bridges | Island radius, bridges per island | Small | 3 (runs differ by bridge layout). Islands without bridges freeze. |
| D. Soft terrain (slow or harsh ground) instead of walls | Crossing penalty 0.3–0.7 | Small, needs a per-cell rate | 4, but fronts blur. Untested here. |
| E. Random noise terrain | Noise threshold | Small | 3, but chokepoints land by chance and often there's no clear front |

## Recommendation

**Ship A first: one river with 2 fords, 4 cells wide, as a static Barrier mask in the tier-3 terrain map. Then add B (2 ridges, passes every 20 cells) as a second preset.**

- It's cheap. It only needs the existing Barrier terrain type.
- In the experiment it gives the clearest front without freezing anything.
- Fords are natural hot spots for the event ticker ("B crossed the north ford").
- Avoid sealed islands.
- To serve criterion 3 (runs differ), randomise where the fords go per seed.

Still to playtest with the real Wa-Tor rules rather than the voter model: does predator pressure push through fords, and does a ford go quiet for long stretches (criterion 8)?
