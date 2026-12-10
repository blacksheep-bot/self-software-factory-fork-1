# Population sparkline: does a live graph make rise and fall feel dramatic?

Lead: departments/game-research/leads/080-population-sparkline.md. Serves fun criterion 2 (rise and fall), which only counts if viewers notice it.

## Evidence

**Known sims.** Population graphs beside the world are a staple of watch-only and ecosystem sims: NetLogo's Wolf-Sheep Predation model, SimLife and Equilibrium-style toys, Golly's population readout, Rimworld/Oxygen Not Included history graphs. They let viewers see predator–prey cycles that are hard to read from the grid alone, because a 10–20% change in cell count is invisible on a busy board. Tufte's sparkline ("word-sized graphic") is designed for exactly this: a trend read in under a second next to the thing it measures.

**Headless experiment** (plain Life, 64x64, 30% soup, 2000 ticks, 5 seeds, swing = drop of 15% or more from a running peak):

| seed | start | end | max | swings | range over last 200 ticks |
|---|---|---|---|---|---|
| 1 | 1224 | 135 | 1393 | 13 | 0 |
| 2 | 1265 | 114 | 1426 | 14 | 0 |
| 3 | 1232 | 141 | 1442 | 40 | 0 |
| 4 | 1228 | 138 | 1407 | 45 | 94 |
| 5 | 1269 | 140 | 1433 | 12 | 24 |

Reading: plain Life has many swings, but they are mostly during the early decay, and 3 of 5 seeds are flat by the end. A sparkline would honestly show "one long crash, then flat". That's useful: it makes criterion 1 failures obvious at a glance. But it can't make a dull run dramatic. The graph shows drama; it doesn't create it.

## Candidates

| Candidate | Tunable numbers | Cost | Criteria served |
|---|---|---|---|
| A. Single sparkline of live count | window 300–500 ticks; height ~40px; width ~grid width; y-axis auto-scaled to the window's min/max | Tiny: ring buffer + canvas polyline, ~40 lines | 2, 4, 8 |
| B. One line per species/colour | same, plus colour per species matching the grid | Small, once species exist | 2, 4, 5, 7 |
| C. Sparkline with peak/crash markers (dot when drop ≥ 25% from peak) | drop threshold 20–30%; hysteresis 15% | Small on top of A | 2, 6 |
| D. Full history chart (whole run, log scale) | downsample to ≤ 500 points | Medium | 3 (compare runs) |

Auto-scaling to the window matters: with a fixed 0–max axis, the late swings in the table (range 24–94 out of 1400) are flat lines. Auto-scaling makes them visible, but it also inflates noise, so keep a minimum span (e.g. 10% of the window max) so a ±2 blinker flicker doesn't look like a crash.

## Recommendation

Build **A now, then B when two species land** (see engineering 125-two-species-viewer). Defaults: 400-tick window, auto-scale with a 10% minimum span, placed directly under the grid, colours matching the cells. Add C only if playtesting shows viewers miss crashes.

Fun check (marlo's view): the sparkline is cheap and passes 2 and 4 only when the sim actually rises and falls. Plain Life mostly doesn't, so judge the sparkline's value on magnitude Life / Lenia / two-species runs, not tier 1. Playtest: show 3 people a 60s clip with and without the line and ask "did anything rise or fall?".
