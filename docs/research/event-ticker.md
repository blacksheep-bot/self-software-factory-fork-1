# Event ticker: which events deserve a headline?

Lead: departments/game-research/leads/050-event-ticker.md. Serves fun criteria 5 (cause and effect) most, plus 6 (surprise) and 8 (pacing).

## Prior art

- **Dwarf Fortress legends / announcements**: only "firsts", deaths of named things and turning points get a line. Routine births do not.
- **RimWorld storyteller letters**: one line, a cause ("raid", "cold snap"), colour-coded by severity. Rate-limited so the player is never flooded.
- **Sports tickers**: lead changes and records, never the running score.

Lesson: a headline is a *change of state* or a *first*, never a level.

## Candidates

| Event | Detector (headless, per tick) | Tunable numbers | Cost | Criteria |
|---|---|---|---|---|
| Extinction | species count goes from >0 to 0 | none | O(1) from existing counts | 2, 5, 7 |
| Near-extinction / comeback | pop < 5% of its peak, later back above 50% | 5%, 50% | O(1), keep peak per species | 2, 6, 7 |
| Boom | pop up >= 50% over a 50-tick window | 50%, 50 ticks | ring buffer per species | 2, 5 |
| Crash | pop down >= 50% over a 50-tick window | 50%, 50 ticks | same buffer | 2, 5 |
| Lead change | top species by count changes, held 20 ticks | 20-tick hold | O(species) | 7, 6 |
| First contact | first tick two species occupy adjacent cells | none (once per pair) | O(cells), only until all pairs met | 5, 6 |
| New record | pop exceeds all-time high by 10% | 10% | O(1) | 2 |
| Stagnation | total change < 1% of cells for 100 ticks | 1%, 100 ticks | O(1) from diff count | 1 (honest warning) |

## Rules for the ticker itself

- Max one headline per ~10 s at default speed (criterion 8); queue the rest, drop the oldest low-priority ones.
- Priority: extinction > first contact > lead change > crash > boom > comeback > record > stagnation.
- Each line names the cause where known: "Red crashed 60% after Blue overtook it" (criterion 5). Pair crash with the event that happened in the previous 50 ticks.
- Colour the species name in its viewer colour (criterion 4, 7).

## Recommendation

Build first: **extinction, crash, boom, lead change**. All four come from per-species counts the sim already has, so cost is near zero, and they give the rise-and-fall arc (2) a voice. Add **first contact** once the two-species viewer lands (engineering 125); it is the best "surprise" line but needs a neighbour scan. Skip record and stagnation for now; they fire too often or describe boredom.

Untested: thresholds above are guesses from prior art. Playtest check: at default speed, does a headline appear every 10–30 s on 5 seeds, and can a watcher explain each one from what they saw? Tune the 50% / 50-tick window first.
