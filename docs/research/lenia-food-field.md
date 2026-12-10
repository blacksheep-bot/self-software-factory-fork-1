# A regrowing food field for Lenia

Goal: make Lenia's population rise and fall (fun criterion 2; metric M4 in `docs/fitness/tier-1.md`). Plain Lenia creatures are stable, so live mass goes flat. A limited, slowly regrowing resource should cause overshoot then crash, like predator and prey. Written from general knowledge of Lenia and predator–prey models (Lotka–Volterra, logistic regrowth); no experiments yet.

## Options

| Option | Idea | Gives rise and fall? | Cost |
|---|---|---|---|
| A. Food gates growth (recommended) | Positive growth is scaled by local food; living cells eat food; food regrows logistically. | Yes: creatures boom where food is, strip it, shrink, food comes back. | One extra grid, no extra convolution. |
| B. Starvation decay | As A, plus cells lose mass where food is gone. | Stronger crashes; risk of total extinction. | Same as A. |
| C. Energy per cell | Each cell carries stored energy; growth spends it. | Yes, but harder to see and tune. | Two extra grids. |
| D. Mass-conserving Lenia (Flow Lenia) | Total mass fixed; mass moves instead of appearing. | No by itself: total mass can't rise and fall. | Much more complex. |

Option A is the smallest change that targets criterion 2. Add B only if A's crashes are too shallow for M4 (less than 20% drop).

## Recommended rule (option A, with optional B)

Per cell, each tick. `A` is Lenia magnitude (0–1), `F` is food (0–1), `U = K * A` is the usual kernel convolution, `G(U) = 2·exp(-((U-μ)²)/(2σ²)) - 1`.

```
g      = G(U)
gain   = g > 0 ? g · F / (F + h) : g        // growth needs food; decay does not
A_new  = clamp(A + dt · (gain - s · (1 - F) · A), 0, 1)   // s = 0 disables option B
F_new  = clamp(F + dt · (r · F_floor_mix(F) · (1 - F) - c · A · F), 0, 1)
```

Where `F_floor_mix(F) = max(F, f0)`: regrowth is logistic but never fully stops, so bare ground always recovers. Without `f0`, a cell eaten to 0 stays dead forever.

Optional: blur food a little each tick (`F += dt · d · ∇²F`) so bare patches have soft edges. Skip it at first.

## Starting numbers

Keep the Lenia values from `magnitude-life.md`: R = 13, μ = 0.15, σ = 0.015, dt = 0.1, one-ring bump kernel. Grid 128×128, toroidal.

| Parameter | Start | Reason |
|---|---|---|
| `r` food regrowth | 0.025 | Per-tick regrowth `dt · r` = 0.0025, so bare ground refills in about 400–1,000 ticks. That fits ≥ 2 cycles in the M4 window (1,000–5,000). |
| `f0` regrowth floor | 0.05 | Bare ground restarts on its own. |
| `c` consumption | 0.4 | A cell at A ≈ 0.5 eats its food in about 50 ticks: fast against regrowth, so creatures overshoot. |
| `h` half-saturation | 0.3 | Growth halves at F = 0.3; smooth, not a cliff. |
| `s` starvation | 0 (then 0.05) | Start without; turn on if crashes are too shallow. |
| Initial food | F = 1 everywhere | Gives the first boom. |

Tuning rule of thumb: the cycle length is set mostly by `1 / (dt · r)`. The ratio `c / r` sets how deep crashes are. Too high: extinction. Too low: flat line (food never runs out).

## How to measure

Use the tier-1.5 metrics as they stand. Live mass = sum of `A` (not food).

- **M4 Rise and fall** is the main test: at least 2 crashes (≥ 20% drop) in steps 1,000–5,000 on 3 of 5 seeds.
- **M1 Survival** catches the main risk: extinction after the first crash. Check live fraction at 5,000.
- **M2, M3, M5, M6** must still pass; food must not make runs periodic (M5) or samey (M3).

Add two cheap numbers, report only:

- **Total food series**, one number per step, like live mass.
- **Food lag**: the lag (in steps) of the best cross-correlation between live mass and total food over 1,000–5,000. In a real boom-bust cycle, food peaks come before mass peaks, so the lag is positive and roughly a quarter of the cycle. Lag near 0 or no clear peak means the two aren't driving each other.

Quick sweep for engineering: `r` in {0.01, 0.025, 0.05} × `c` in {0.2, 0.4, 0.8}, 5 seeds each, 5,000 steps. Pick the cell with the most M4 crashes that still passes M1.

## Is it fun?

Expected wins beyond M4: bare patches show where creatures fed (criterion 5, visible cause), and creatures that drift toward fresh food look like they are hunting. Draw food as a faint background colour under `A`. These are guesses until someone watches a run.
