# Named individuals

Lead: departments/game-research/leads/100-named-individuals.md. Question: if we tag the oldest or most fertile creature with a name and follow it, do viewers care when it dies?

## Prior art

- **Dwarf Fortress**: every creature has a name and history. Attachment comes from the *story* (deeds, kills, relatives), not the name alone. Legends mode is read afterwards.
- **RimWorld / The Sims**: few actors (5–20), each with traits. Attachment needs a small cast; nobody bonds with creature #4,812.
- **Creatures, Tamagotchi, aquarium sims**: one followed animal plus a lifetime counter ("age 312") is enough for viewers to mourn it.
- **Twitch Plays / fish-tank streams**: viewers name standout individuals themselves. Named things become running jokes and get cheered for.
- **The Bibites / Evolution simulators**: "oldest alive" and "most offspring" leaderboards are the most-watched panels.

## The catch for our sim

In Game of Life (tier 1) a cell is not a creature: it lives a tick or two and has no identity. Naming a cell means nothing. Something only persists if it is a **lineage** (needs colour-by-lineage, engineering/180) or a **pattern** (a glider, a stable blob). So named individuals depend on what tier we are on.

## Candidates

| # | Candidate | Tunable numbers | Cost | Criteria served |
|---|-----------|-----------------|------|-----------------|
| A | **Named lineages**: give each founder hue a generated name ("House Vell"). Show the top 3 by cell count with age; ticker line when one goes extinct | max 6 names on screen; extinction = 0 cells for 20 ticks (avoids flicker) | Small, *if* colour-by-lineage exists. One name table plus a count per hue bin | 7, 5, 2, 4 |
| B | **Champion creature**: when species/agents with persistent IDs exist, name the oldest and most fertile; draw a ring around it; obituary in ticker on death | at most 1–3 champions; re-pick on death after 5 s; name only creatures older than ~2× median lifespan | Medium. Needs persistent agents (not in Life yet) | 7, 6, 8 |
| C | **Named patterns**: detect long-lived connected blobs in Life, name them, track by overlap | min age 200 ticks; overlap ≥50% to keep identity | High. Blob tracking is fiddly and blobs merge/split, so identity is shaky | 7, 6 |
| D | **Leaderboard only**: "oldest", "biggest family", no names | 3 rows | Smallest | 7 |

## Tuning notes (reasoning, not playtested)

- Keep the cast small. More than ~6 named things on screen and viewers stop tracking (fails 4).
- A name must last long enough to matter. If champions die within ~10 s, the viewer never bonds. Aim for a champion life of 1–5 minutes at default speed; that also gives a notable event (a death) at the pacing of criterion 8.
- Death must be shown: a flash plus a ticker line ("House Vell has fallen, age 1,240"). An unannounced death is not felt (criterion 5). Reuses the event ticker work.
- Names: short, pronounceable, generated from syllables. Avoid real names.

## Recommendation

**Build A (named lineages) after colour-by-lineage lands; defer B until there are persistent agents; skip C.** A is cheap, turns the colour families into characters, and makes extinctions into events the viewer can feel, serving criteria 7 (root for) most of all, plus 5 and 2. On its own, naming does not help 1 or 3.

Playtest check: run 5 seeds for 2,000 ticks with a fresh viewer. Ask them, without hinting, "who are you rooting for?" Keep it if they name a house, and react when it falls, in at least 3 of 5 runs.
