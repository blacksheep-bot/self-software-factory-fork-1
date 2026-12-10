# Rare events: meteor, plague or migrating herd?

Lead: `departments/game-research/leads/150-rare-mutation-events.md`. Conference 2026-12-10: pick ONE fixed rare event with tunable odds, set per tier; no new rules during tuning.

No headless experiment was run for this note. The reasoning comes from known sims (Life with noise, SimCity/RimWorld disasters, Dwarf Fortress legends, Lotka–Volterra models with shocks). The first tuning pass should check the numbers below against real runs.

## Candidates

| Event | What happens | Tunable numbers | Cost | Fun criteria served |
|---|---|---|---|---|
| **Meteor** | A disc of cells is wiped out (or scattered with random live cells) | odds per tick (p), radius r, wipe vs. seed mode | Very low: one grid operation, works on every tier including plain Life | 6 surprise, 5 cause and effect (a visible crater), 1 sustained activity (reseeds a stalled board), 2 rise and fall (a local crash, then regrowth) |
| **Plague** | Infected cells of one species die with some chance and spread to neighbours for N ticks | odds p, kill chance k, spread chance s, duration d | Medium: needs per-cell state, and only makes sense once there are species (tier 2+) | 2 rise and fall (strong), 7 something to root for (a species survives), 6 surprise. Weak on 4: the spread is hard to read without an overlay |
| **Migrating herd** | A group of live cells or prey enters from one edge and moves across | odds p, herd size n, speed v | Medium–high: needs movement rules, and in Life it is just a glider, so it adds little | 6 surprise, 7 rooting. Risks being a "new rule" in disguise, and it only means something once there is a predator/prey tier |

## Recommendation: meteor

- It is the only candidate that works from tier 1 up without new per-cell state. That fits "one fixed feature, odds agreed per tier".
- The cause is easy to see: a crater appears, so viewers can retell "the meteor hit the big colony and the rivals took over". Criteria 5 and 6 together are what make a story worth retelling.
- It also fixes Life's main weakness (criterion 1): random starts that settle into still lifes. In seed mode a meteor restarts activity.
- Plague is the better story engine once there are species. Note it for a later conference, not now.

### Starting numbers to tune (per tier)

- Odds: about 1 meteor per 2,000–5,000 ticks. With criterion 8 (something every 10–30 s at default speed), a meteor should be a rare highlight, not the pacing source. Target: about 1 per 1–3 minutes of viewing.
- Radius: 3–8% of the grid's shorter side. Too small and nobody notices; too big and it resets the run.
- Mode: wipe on tiers with dense life, seed on tiers prone to stalling.
- Feedback: a short flash or ring where it lands, plus an event log line ("Meteor at (x,y), 42 cells lost").

### Playtest check (is it fun?)

Run 5 seeds for 10k ticks each, with and without meteors. Pass if a viewer can point to at least one meteor that changed who was "winning", and if runs with meteors differ more at the end (criterion 3).
