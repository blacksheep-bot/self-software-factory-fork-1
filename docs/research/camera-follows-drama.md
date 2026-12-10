# Can an auto-camera find the most interesting spot?

Lead: `departments/game-research/leads/040-camera-follows-drama.md`. Serves fun criteria 4 (readable at a glance) and 6 (surprise), and touches 8 (pacing).

## Prior art

- **Sports and esports auto-directors** (e.g. spectator modes in RTS games) score "interest" per region from recent kills and unit density, then cut with a minimum shot length so the view doesn't jitter.
- **Dwarf Fortress / RimWorld** don't move the camera; they post alerts and let the viewer jump. That is the safer fallback.
- **Golly / Life viewers** have no auto-camera; the usual heuristic for "where is something happening" is cell-change rate.

## Headless experiment

128×128 Life soup, 16×16 tiles (64 tiles), 2,000 ticks, seeds 1–3. Script was throwaway (`/tmp/cam/exp.ts`). It took the tile with the most changed cells per tick.

| Selector | Camera switches per 2,000 ticks |
|---|---|
| Raw per-tick maximum | 778–1,067 (a cut every ~2 ticks, unwatchable) |
| EMA (α=0.05) plus hysteresis (switch only if 1.5× current) | 26–32 (one cut every ~70 ticks) |

Other findings:
- Seed 2 went quiet (17 of 64 tiles active by tick 2,000), and its top tile was stuck at exactly 15.0. That looks like an oscillator. **Raw change rate rewards blinkers**, which are busy but dull.
- Fix: count a cell as changed only if it differs from its state **2 ticks ago** (and optionally 3 ticks ago). This ignores period-2 (and period-3) oscillators at almost no cost.

## Candidates

| # | Signal | Cost | Criteria served | Notes |
|---|---|---|---|---|
| A | Raw cell-change rate per tile | O(cells), trivial | 4 | Jittery, and blinkers fool it. |
| B | A + EMA + hysteresis + minimum dwell | O(cells) | 4, 8 | Calm. Still fooled by oscillators. |
| C | B with "changed vs t−2" novelty | O(cells) + one extra grid copy | 4, 6, 8 | **Recommended.** |
| D | Population swing per tile (Wa-Tor: fish/shark delta, kills) | O(cells) | 2, 5, 6 | Best for later species tiers. Plugs into C as the per-tile score. |
| E | Event-driven: jump to the latest ticker event (see event-ticker.md) | Free once events exist | 5, 6 | Good override for rare events. |

## Tunable numbers

- Tile size: 16 cells (about 1/8 of the grid side).
- EMA α: 0.05 (about a 20-tick memory).
- Hysteresis: switch only if the new tile scores ≥1.5× the current one.
- Minimum dwell: 150 ticks, which is about 10–15 s at default speed and meets criterion 8's 10–30 s pacing.
- Pan, don't cut: ease over about 0.5 s so the viewer keeps their bearings (criterion 4).

## Recommendation

Build **C** as an opt-in "follow drama" toggle in the Life viewer: per-tile novelty (changed vs t−2), EMA 0.05, 1.5× hysteresis, 150-tick dwell, eased pan, and a small minimap rectangle showing where the camera is. Default **off**. Watching the whole board is still the main view, and a camera that wanders on its own can hide the rise and fall of the whole board (criterion 2). Later, reuse the same scorer with D's per-species deltas for Wa-Tor, and let E's rare events override the dwell.

Is it fun? It's a cheap win for big grids, but only if it's calm. The experiment shows that without smoothing it is noise. Next step: build it, then playtest 3 seeds at 256×256.
