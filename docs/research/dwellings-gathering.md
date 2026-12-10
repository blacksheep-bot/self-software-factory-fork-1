# Dwellings and resource gathering (Tier 4, Stone Age)

Goal: settlements appear without anyone scripting "build a village". Keep the rules few enough that a playtest shows cause and effect.

## Resources

| Resource | Where it spawns | Regrowth | Used for |
| --- | --- | --- | --- |
| Stone | Fixed outcrops on rocky cells | None (finite, depletes) | Dwelling walls |
| Wood | Forest cells | Slow regrow (trees replant near trees) | Dwelling frame, fuel |
| Fish | Water cells next to land | Logistic regrowth, collapses if overfished | Food (energy) |

Each life form carries at most one unit at a time. That limit forces trips, and trips are what make places matter.

## Gathering rules

1. A life form on or next to a resource cell takes 1 unit, which costs a little energy.
2. Fish is eaten right away when hungry, otherwise carried home.
3. Stone and wood are always carried to the nearest dwelling site.

## Dwelling rules

1. **Found:** a life form holding wood, with no dwelling within radius R (about 6 cells), drops a *site* on its cell.
2. **Build:** a site turns into a dwelling once it holds 3 wood and 2 stone.
3. **Benefits:** next to a dwelling, energy decay is halved, reproduction is allowed only there, and the dwelling stores up to 5 fish.
4. **Decay:** a dwelling loses 1 wood every N ticks unless someone deposits wood. When it runs out of wood it becomes rubble, which still holds its stone and can be rebuilt cheaply.
5. **Pull:** wandering life forms drift toward the nearest dwelling they can see.

## Emergent behaviour to expect

- **Clustering at edges:** dwellings appear where forest, rock and water meet, because round trips are shortest there. If they appear in the middle of nowhere, R or the carry limit is wrong.
- **Village growth:** the pull rule plus breeding only at home should turn one hut into a cluster within a few generations.
- **Rings of depletion:** fish and trees thin out in a growing circle, so trips get longer and gatherers spend more energy.
- **Budding or migration:** when trips get too long, a life form carrying wood far away starts a new site, giving daughter villages.
- **Ruins:** abandoned villages decay to rubble, and later arrivals reuse the stone. This is a visible history players can read.
- **Boom and bust:** overfishing ties back to the predator-prey cycles (see predator-prey-cycles.md).

## Is it fun? What to check in a playtest

- Can a viewer point at a village within about 2 minutes of watching?
- Do any ruins appear and later get rebuilt? That story beat is the hook.
- Failure signs: one mega-village that never buds (lower the pull), or huts everywhere (raise R).

## Tuning knobs

R, the dwelling cost (3 wood and 2 stone), the decay interval N, fish regrowth rate, and the carry limit.
