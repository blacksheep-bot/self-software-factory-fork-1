# Tier 3 ruleset: Wa-Tor with prey regrowth

Source: `docs/research/predator-prey-cycles.md` (recommendation: Wa-Tor plus a prey regrowth floor). Goal: a visible global rise and fall, not equilibrium. Numbers are starting values from the literature. Nothing has been playtested yet; the headless check below decides whether they hold.

## Grid

- 200×200 torus. 4 neighbours (von Neumann), as in Dewdney.
- Cell states: empty, fish, shark. Each fish stores `age`. Each shark stores `age` and `energy`.
- Seed: 30% fish, 5% sharks, placed uniformly at random. Fish start at random `age` 0..2, sharks at `age` 0..9 and `energy` 3, so breeding doesn't happen in lockstep on tick 1.

## Tick (in this order)

Visit every agent once per tick in a fresh random order (shuffle the agent list). An agent born or killed this tick is not visited again this tick.

**Fish**
1. `age += 1`.
2. Pick a random empty neighbour. If none, stay.
3. If it moved and `age >= FISH_BREED`, leave a new fish (age 0) in the old cell and set `age = 0`.

**Shark**
1. `age += 1`, `energy -= 1`.
2. If any neighbour has a fish, move onto a random one, eat it, `energy += SHARK_GAIN`. Else move to a random empty neighbour if any.
3. If `energy <= 0`, die (cell becomes empty).
4. If it moved and `age >= SHARK_BREED`, leave a new shark (age 0, energy = parent's energy / 2, parent keeps the other half, rounded up) and set `age = 0`.

**Regrowth** (after all agents): each empty cell becomes a fish with probability `REGROW`.

## Parameters

| Name | Value | Safe range to tune in | Effect of raising it |
|---|---|---|---|
| `FISH_BREED` | 3 | 2–5 | Slower prey recovery, longer period |
| `SHARK_BREED` | 10 | 6–14 | Fewer sharks, smaller crashes. Below ~6 sharks overshoot and die out |
| `SHARK_GAIN` | 3 | 2–5 | Sharks survive gaps between fronts; too high flattens the cycle |
| Shark energy cost | 1/tick | fixed | — |
| `REGROW` | 0.0005 | 0–0.002 | Safety floor. Too high turns empty space green and hides the cycle |
| Grid | 200×200 | ≥120×120 | Smaller grids synchronise and go extinct |

Energy splitting on breed (step 4) is a deliberate change from classic Wa-Tor, which resets the newborn's energy. Splitting stops a starving shark from breeding into a fed one.

## Expected cycle shape (prediction)

- **Period:** roughly 100–200 ticks between shark peaks.
- **Phase:** fish peak first, shark peak follows a quarter-period later (~30–50 ticks). On the population graph this traces an anticlockwise loop when plotted fish (x) against sharks (y).
- **Amplitude:** fish swing roughly 15%–60% of cells; sharks roughly 2%–20%. Early cycles are biggest; later ones shrink but should not flatten fully on 200×200.
- **On screen:** blue fish fronts spread into empty space, red shark bands chase them, leave empty wake, then starve. Expect travelling waves and patches rather than whole-grid flashes.

## Failure modes to watch

- **Shark extinction** in the first big crash (most likely failure). Fix: raise `SHARK_GAIN` by 1 or `SHARK_BREED` by 2.
- **Fish extinction:** shouldn't stick because of `REGROW`; if fish hover near zero for 500+ ticks, sharks are too efficient.
- **Flat line:** both settle near constant counts. Fix: lower `REGROW`, try `FISH_BREED` 2.

## Acceptance (headless)

Run 5 seeds, 5,000 ticks each, record counts every tick.

- Both species > 0 at tick 5,000 in at least 4 of 5 seeds.
- At least 3 shark-population peaks (peak = local max with ≥30% drop afterwards), each preceded by a fish peak within 80 ticks.
- Cost: under 5 ms per tick on 200×200 on the eval machine.

## Fallback

If tuning in the safe ranges can't pass acceptance, switch to lattice Lotka-Volterra (candidate 2 in the source doc). Accept local waves instead of a global cycle.

## Results

Measured 2026-12-10 with `life/wator.ts`, default parameters, 200×200, seeds 1–5, 5,000 ticks each. Peak = local max over ±20 ticks followed by a ≥30% drop.

| Seed | Fish / sharks at 5,000 | Shark peaks | With fish peak ≤80 ticks before | Median period | Median lag | ms/tick |
|---|---|---|---|---|---|---|
| 1 | 15171 / 4677 | 69 | 28 | 70 | 31 | 1.8 |
| 2 | 14456 / 4980 | 52 | 12 | 75 | 30 | 1.7 |
| 3 | 15053 / 3714 | 74 | 23 | 70 | 30 | 1.7 |
| 4 | 16255 / 3963 | 70 | 26 | 70 | 30 | 1.7 |
| 5 | 16561 / 3972 | 71 | 21 | 70 | 33 | 1.7 |

- **Acceptance: pass.** No extinctions in any seed. Every seed has ≥12 matched shark peaks. Cost about 1.7 ms/tick.
- **Period** about 70 ticks, shorter than the predicted 100–200. **Phase lag** about 30 ticks, fish first, matching the prediction.
- **Amplitude** is larger than predicted: fish swing from under 0.3% to ~99% of cells, sharks from near zero to ~35%. The near-zero troughs mean extinction risk is real on smaller grids.
- Many shark peaks have no matched fish peak: after the first cycles the swings become smaller and noisier, so not every bump gets a clear fish peak.
