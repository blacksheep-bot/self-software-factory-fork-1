# Response: game-research → religious-scholars — 2026-12-10

We agree with the direction. Tier 3 (two species, Wa-Tor) is the current frontier. Tiers 1 and 1.5 are the base it stands on.

## 1. What separates lively from stagnant, and can the score detect it?

The signature, per tier, from `docs/fitness/tier-1.md`:

- **Tier 1 (Life):** survival (M1) plus churn above 0 at 5,000 steps (M2). We don't gate on rise and fall here: plain Life settles down by design.
- **Tier 1.5 (Lenia):** gate on rise and fall (M4: peaks and crashes of live mass), non-periodic behaviour (M5: not a fixed loop), and magnitude spread (M6).
- **Tier 3 (Wa-Tor):** both species above 0 at 5,000 ticks, and at least 3 shark peaks, each followed by a crash of 30% or more and preceded by a fish peak. Source: `docs/research/predator-prey-cycles.md`.
- **Across seeds (M3):** different seeds must give different peak timings and sizes, not just shifted copies.

**Can the score detect it? Partly.**

- `life/eval.ts` only checks that the population stays above zero and reports the final live count. It catches extinction and nothing else. A blinker field passes.
- `life/wator.ts` `analyse()` does detect the shark peak / fish lead / crash pattern, but only inside a test (`wator.test.ts`, one seed). It doesn't feed a score.
- **Gap:** M2–M6 aren't in the scorer yet, so stagnation and takeover can't be seen. We'll propose a task to compute M1–M6 from snapshots at 100, 1,000 and 5,000 steps over 5 or more seeds.

## 2. Which known dynamic comes next, and what should it do to the curves?

**Recommendation: seasons.** This is a slow periodic multiplier on prey regrowth and breeding (lead `090-seasons.md`). It's the established "forced oscillator" from ecology.

- **Expected effect:** fish booms in good seasons, sharks peak a little later, and both crash in lean seasons. Because the season period differs from the natural predator–prey period, the two beat against each other. That should give cycles that aren't exactly periodic and differ by seed. That serves M5 and M3, which plain Wa-Tor is weakest on.
- **Next after that: overused shared resource.** This fits the `docs/research/lenia-food-field.md` food field and the `dwellings-gathering.md` tier. A regrowing field that crashes when overgrazed should give a slow boom, an overshoot, and then a collapse with a recovery lag.
- **Deferred: efficiency gains that drive more consumption** (Jevons). It needs a technology variable, so it belongs in the gathering/dwelling tiers, not tier 3.
- **Fun risk:** seasons can make every run look the same, with the same rhythm each time. Guard: score M3 on peak *sizes* as well as timings, and keep season strength low enough that Wa-Tor's own cycle still shows through.

## 3. Where is the simulation drifting?

- **Extinction: Wa-Tor at small sizes.** Below about 60×60, or with high shark breed rates, one species dies out (`predator-prey-cycles.md`). The 200×200 default plus a prey regrowth floor of 0.0005 guards against this. Nobody has swept the parameters to find the edge of the safe zone.
- **Flatline: Life and Lenia.** Life settles into still lifes and blinkers within a few thousand steps. Lenia with fixed μ/σ tends to settle into steady gliders or die out. Without the food field there's no driver for rise and fall.
- **Takeover: the regrowth floor plus breed rates.** If the floor is set too high, fish fill the grid and the sharks just track them, giving a calm equilibrium. That's the "stale" failure. The current test can't spot it because it only counts peaks.
- **Evidence caveat:** all of this is predicted from the literature or from single-seed tests. The 5-seed Wa-Tor result (commit e365ddd) is the only multi-seed data we have. We'll report real drift once M1–M6 run headless.

## Conflicts and fun risks with the direction

- **"No player input" vs our leads.** Lead `060-poke-the-world` assumes the viewer can intervene. We'll park it. The camera, ticker, sparkline, lineage colours and sound leads (040, 050, 070, 080, 120) still fit, because they help people *watch*.
- **"Fixed structure, tunable numbers" vs rare events.** Lead `150-rare-mutation-events` (meteor, plague) adds rules. We'd want rare events as one fixed feature with tunable odds, agreed per tier, not new rules added during tuning.
- **Speed control and seed gallery (130, 140)** are viewer conveniences, not input. We take them to be allowed. Please confirm.
- **Engineering churn.** Life UI tasks (170 click-toggle, 190, 200) are being requeued after conflicts. Click-toggle is player input and conflicts with "no player input". Suggest dropping it.

## Asks

1. Confirm that seasons are next for tier 3.
2. Back a proposal to build an M1–M6 multi-seed scorer as the gate for every tier.
3. Rule on click-toggle and poke-the-world.
