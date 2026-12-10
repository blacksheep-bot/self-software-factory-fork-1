# Fitness metrics: tier 1 and tier 1.5

Named metrics for the headless eval (engineering 070) at tier 1 (Conway's Life) and tier 1.5 (magnitude Life). Sources: `docs/tier-roadmap.md`, `docs/fun-criteria.md`.

## Setup

- Grid: fixed size (e.g. 128×128), toroidal wrap.
- Seeds: run each build on at least 5 seeds; random fill of about 30%.
- Snapshots: keep the full grid at steps 100, 1,000 and 5,000.
- Live-mass series: record live mass at every step (cheap; one number per step).
  - Tier 1: live mass = number of live cells.
  - Tier 1.5: live mass = sum of cell magnitudes. A cell counts as "live" when its magnitude is above a small threshold ε (e.g. 0.05 of max).

Scores are tracked per metric (Pareto-style), not summed.

## Which metrics gate which tier

The human's point: plain Life settles into equilibrium, so scoring rise and fall at tier 1 would block progress.

| Metric | Tier 1 | Tier 1.5 |
|---|---|---|
| M1 Survival | gate | gate |
| M2 Sustained activity | gate (weak) | gate |
| M3 Seed difference | gate (weak) | gate |
| M4 Rise and fall | report only | gate |
| M5 Non-periodic | report only | gate |
| M6 Magnitude spread | n/a | gate |

"Report only" means it is logged and shown on the dashboard but never fails a build.

## Metrics

### M1 Survival

- Compute: live fraction = live cells ÷ grid cells, at 100, 1,000 and 5,000.
- Good: above 0 at all three; not above 0.9 (a flooded grid is as dead as an empty one).
- Tier 1 Conway on a 30% fill normally ends around 0.02–0.05, so it passes.

### M2 Sustained activity

- Compute: churn = cells that changed state (tier 1.5: changed by more than ε) between step t and t+1, ÷ grid cells. Take it at t = 100, 1,000 and 5,000 (step once past each snapshot).
- Good:
  - Tier 1: churn at 5,000 > 0. Blinkers count; that's the point of the weak gate.
  - Tier 1.5: churn at 5,000 ≥ 0.01, and churn at 5,000 ≥ 0.25 × churn at 100 (activity mustn't just fade).

### M3 Seed difference

- Compute: for every pair of seeds, the Hamming distance (tier 1.5: mean absolute magnitude difference) between their 5,000-step grids, ÷ grid cells. Also compare live-mass curves: the spread (coefficient of variation) of live mass at 5,000 across seeds.
- Good:
  - Tier 1: mean pairwise distance > 0 (no two seeds end in the same grid).
  - Tier 1.5: mean pairwise distance ≥ 0.05, and live-mass CV at 5,000 ≥ 0.1. Low CV means "samey" runs even if pixels differ.
- Limitation: pixel distance says little about whether a viewer can tell runs apart. Later tiers should compare summary features (live mass, cluster counts) instead.

### M4 Rise and fall

- Compute: smooth the live-mass series with a moving average (window 20). Find peaks: local maxima followed by a drop of at least 20% of the peak before the next rise. Count crashes in two windows: steps 100–1,000 and 1,000–5,000. Also record the largest crash depth (peak ÷ following trough).
- Good: tier 1.5 needs at least 2 crashes in 1,000–5,000 on at least 3 of 5 seeds. Crashes only before 1,000 don't count; that's the normal settling of the random start.
- Tier 1: report only. Plain Life usually shows one early decay and then a flat line, which is expected.

### M5 Non-periodic

- Compute: hash the grid every step from 4,000 to 5,000 (tier 1.5: quantize magnitudes to 16 levels first). Find the smallest period p where grid at t equals grid at t−p.
- Good: no period ≤ 1,000 found. A short period (blinkers, still lifes) means the run has frozen into a loop.
- Tier 1: report only; Conway nearly always loops with period 1 or 2.

### M6 Magnitude spread (tier 1.5 only)

- Compute: among live cells at 1,000 and 5,000, the histogram of magnitudes in 10 bins; take its entropy ÷ log(10).
- Good: ≥ 0.5. Near 0 means cells collapsed back to all-or-nothing, i.e. the build is just binary Life again.

## Cheap checks first

Per the cascade in `docs/tier-roadmap.md`, run M1 at step 100 first and stop if it fails. Then run to 1,000, check M1 and M2, then run to 5,000 for the rest.

## Open questions

- Grid size and fill rate are guesses; engineering should tune them once the sim exists.
- Thresholds (0.01 churn, 20% drop, 2 crashes) are starting points to recalibrate against real runs.
