# Terrain for tier 3

Task: `departments/game-research/queue/020-terrain.md`. Terrain sits in the same tier as multiple species (see `predator-prey-cycles.md`). Each cell gets a fixed terrain type beside its life state. Terrain changes the birth, death or movement rules locally. Written from theory; nothing here has been playtested. Every "serves rise-and-fall" claim is a prediction to check headless.

## Terrain types

| Terrain | Rule effect | Why it serves rise-and-fall |
|---|---|---|
| **Plain** (default) | No change. | The baseline, so the other types have something to stand out against. |
| **Fertile** (river or meadow) | Prey birth rate ×2 (for B3/S23-style rules, also allow birth on 2 neighbours). | Booms start here. Populations swell around it, overshoot and crash, so the rise reads clearly on the history graph. |
| **Refuge** (forest or thicket) | Predators can't enter or eat here. Prey birth is halved. | Stops the crash ending in extinction. Prey survive in the refuge and spill out to restart the next rise. This is the spatial-refuge mechanism from Wa-Tor. |
| **Harsh** (desert) | Every cell dies with an extra chance each tick (around 10%), whatever its species. | Sets a frontier. Growth hits a wall and falls back, which creates visible edges and repeated pushes outward. |
| **Barrier** (water or rock) | Nothing is born, survives or moves here. | Splits the world into regions that rise and fall out of phase. One region's crash is offset by another's boom, so the world as a whole doesn't die all at once. |

## Notes for playtesting

- Is it fun? Terrain should be visible at a glance (fixed muted colours under the bright life layer). If a player can't predict "the forest will save them", it's only noise.
- Start with one map: a refuge patch inside a fertile ring, harsh land at the edges and a river barrier. Measure whether boom-and-bust waves keep going for 1000+ ticks with no extinction.
- Keep terrain static in tier 3. Moving or eroding terrain is a later idea.
