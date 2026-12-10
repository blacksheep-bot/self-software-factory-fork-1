# Seasons: a slow periodic food multiplier on Wa-Tor

Lead: `departments/game-research/leads/090-seasons.md`. Question: does a slow periodic food multiplier give reliable boom and bust in Wa-Tor plus regrowth?

## Short answer

Wa-Tor plus regrowth already cycles on its own, about every 70 ticks, with no seasons. Seasons don't create the rise and fall. A strong season (amplitude 0.5) does change the **peak sizes**: big boom years and lean years. A weak one (0.2) is barely measurable.

## Candidates

| Candidate | What changes | Cost |
|-----------|--------------|------|
| A. Regrowth multiplier | `regrow × m(t)` | 1 line in `step` |
| B. Fish breeding multiplier | `fishBreed / m(t)`, rounded | 1 line |
| C. Shark food value | `sharkGain × m(t)` | 1 line, but integer gain makes it coarse |
| D. A + B together (tested) | prey food supply and breeding both follow the season | 2 lines |

`m(t) = 1 + A·sin(2πt / P)`. Tunable numbers: amplitude `A`, period `P` in ticks.

## Experiment

Script: `docs/research/seasons-exp.ts` (candidate D, 120×120, 4,000 ticks, seeds 1–3, scored with `analyse()` from `life/wator.ts`). M3 is scored on both timing (period CV between shark peaks) and peak size (CV of shark peak heights), as the conference asked.

| A | P | shark peaks | period CV | peak-height CV |
|---|---|-------------|-----------|----------------|
| 0 | – | 57–63 (seed 1: sharks died out) | 0.34–0.40 | 0.17–0.18 |
| 0.2 | 300 | 52–56 | 0.35–0.39 | 0.18–0.20 |
| 0.2 | 600 | 54–60 | 0.34–0.40 | 0.18–0.21 |
| 0.5 | 300 | 46–49 | 0.39–0.43 | 0.30–0.31 |
| 0.5 | 600 | 49–56 | 0.33–0.38 | 0.28–0.33 |

What this shows:
- Timing barely changes. The ~70-tick predator-prey cycle runs faster than any season, so seasons don't lock it.
- Peak sizes vary much more at A=0.5: CV rises from 0.18 to about 0.30. The rhythm becomes "good seasons, bad seasons" layered on the fast cycle.
- With no season, seed 1 lost its sharks. None of the seasonal runs did. That is one seed, so it's a hint, not a result.

## Fun criteria

- **2 Rise and fall:** already met. Seasons add a slower, larger arc on top (fat and lean seasons). Helpful, but not needed as a backup.
- **5 Cause and effect:** the strongest reason to add them, if the season is visible (background tint or a "winter" label). "Winter came, the fish thinned, the sharks starved" is a story a viewer can tell.
- **8 Pacing:** P=600 gives a notable change every season; how long that takes depends on the tick rate.
- **3 Runs differ:** no effect; every run follows the same calendar. Possible downside.
- **6 Surprise:** small negative. Forced rhythm is predictable.

## Recommendation

Add candidate D as an **optional, default-off** setting with A=0.3 and P=600, plus a visible season indicator. Don't use it as the fix for criterion 2: plain Wa-Tor already gives that. The conference wants season strength kept low. A=0.2 is too weak to see, and A=0.5 clearly changes peak sizes without stopping the cycle, so 0.3 is the compromise. Engineering should confirm 0.3 on the same script before it becomes the default.

Not yet tried: candidate C, and a seed-randomised season phase or length (to help criterion 3).
