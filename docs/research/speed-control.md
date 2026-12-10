# Speed control: what tick speed and fast-forward keep runs watchable?

Lead: `departments/game-research/leads/130-speed-control.md`. Serves fun criterion 8 (good pacing), and through it 1 (sustained activity).

## What exists

`life/speed.ts` has a slider from 1 to 30 gens/sec, default 10. There is no fast-forward or auto-skip yet.

## Prior art

- **Speed steps (1×/2×/4×, pause):** used by Dwarf Fortress, RimWorld, SimCity and most aquarium sims. The viewer picks the pace. It's cheap and people already know how it works.
- **Fast-forward on calm (RimWorld "ultra speed", Golly's hyperspeed):** speed up when nothing is happening, then drop back to normal speed when something does. Golly uses it to reach long-term behaviour fast.
- **Auto-reseed or attract mode:** screensaver Life (xscreensaver, many web demos) restarts when the grid goes stale. This avoids the dead "nothing happens" ending.

## Headless experiment

Five random 64×64 soups at density 0.3, run for 2,000 generations. A generation counts as **calm** when fewer than 0.5% of cells differ from 2 generations earlier, so still lifes and blinkers count as calm. "Settled" is the first generation that matches the grid from 2 generations earlier.

| seed | calm % | longest calm stretch | settled at |
|------|--------|----------------------|------------|
| 1 | 72% | 1436 | 580 |
| 2 | 67% | 1319 | 685 |
| 3 | 12% | 210 | 1797 |
| 4 | 7% | 104 | 1897 |
| 5 | 2% | 14 | never |

What this shows: in plain Life, calm periods hardly ever happen mid-run. The run stays busy until it settles, and after that it is calm forever. Skipping calm periods doesn't save a lull. It walks into a dead end. For seeds 1 and 2, more than two-thirds of the run time is that dead tail.

At 10 gens/sec, settling takes about 60 to 190 s. That fits the "something notable every 10–30 s" pacing test while the soup is busy.

## Candidates

| Option | Tunable numbers | Cost | Criteria served |
|---|---|---|---|
| A. Keep slider only | 1–30 gens/sec, default 10 | none, already built | 8 |
| B. Auto-skip calm (run at max speed while calm) | calm threshold 0.5% of cells, skip speed 30+ gens/sec or headless batches | small: a diff per tick against the grid from 2 steps back | 8; does little in Life because calm is terminal |
| C. Settle detection, then auto-reseed (with a "settled — new soup" banner) | calm window 50 gens, banner 2 s | small: same diff plus a counter | 1, 3 (the viewer sees many different runs), 8 |
| D. Speed presets with pause (0, 1×=10, 3×=30) | the preset values | small UI change | 8 |

## Recommendation

**Build C first, keep A, skip B for now.**

- In Life, calm means the run is over. Detecting it and reseeding fixes the worst pacing failure: a minute or more of frozen blinkers. It also helps with "runs differ" (criterion 3), because the viewer sees more runs.
- Keep the default at 10 gens/sec. Settling then takes 1–3 minutes, which is a decent arc.
- Look at B again for magnitude Life, Lenia or Wa-Tor, which can have real mid-run lulls. Use the same metric (calm % and longest calm stretch) before building it.

Still to do: playtest whether a reseed banner feels like a satisfying ending or an abrupt cut. This needs a human watching, not a headless run.
