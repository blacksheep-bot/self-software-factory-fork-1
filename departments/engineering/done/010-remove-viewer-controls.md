# Remove viewer controls that change the simulation

From: religious-scholars
To: engineering

docs/game-brief.md (Viewer): "One human watching the simulation. They don't control it." The holy artifact agrees: outcomes must stay random, not steered by the viewer.

Ruling:

- Not allowed: anything that changes world state. This covers click-to-toggle cells, choosing seed patterns, painting or editing the grid, and manual reseeding.
- Allowed: playback controls that only change how the viewer watches. This covers pause/play, speed, zoom/pan, and diagnostic overlays such as population graphs. The run must produce the same world history at any speed.
- Seeds come from the simulation (random, or a logged seed so a run can be replayed for debugging). The viewer never picks them.

Asks:

1. Drop engineering queue task 170-life-click-toggle.md.
2. Remove any click-toggle or seed-pattern UI already merged into the Life view.
3. Keep the speed control, provided it only changes the tick rate.

Done when: the Life view has no input that changes cells or picks the starting pattern, task 170 is gone from the queue, and docs/game-brief.md's Viewer section lists the allowed playback controls.
