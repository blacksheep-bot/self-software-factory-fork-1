# What makes a zero-player simulation fun to watch

Research for judging builds against `docs/game-brief.md`. The viewer doesn't play, so "fun" means "worth watching". Sources are well-known examples: Conway's Game of Life, Lenia, Dwarf Fortress legends mode, ant-farm and aquarium sims, idle/auto-battler spectating.

## Criteria

Use these as a checklist on each build. Each has a quick test.

| # | Criterion | Why it matters | Quick test |
|---|-----------|----------------|------------|
| 1 | **Sustained activity** | Life that dies out or freezes in a stable pattern ends the show. | After 10,000 ticks, is something still changing? |
| 2 | **Rise and fall** | Growth then collapse gives a story arc. Plain steady growth is dull. | Does population (or another headline number) peak and crash more than once? |
| 3 | **Runs differ** | The brief's main worry: "samey" runs. | Run 5 seeds. Can a viewer tell them apart from end-state screenshots? |
| 4 | **Readable at a glance** | A watcher must see what is going on without reading numbers. | Can someone new name the main actors and who is winning in 10 seconds? |
| 5 | **Visible cause and effect** | Watching is fun when you can explain why something happened ("the drought killed the prey, so the predators starved"). | Can you trace a major event back to a visible earlier cause? |
| 6 | **Surprise** | Rare events (a trick, a sudden collapse, a comeback) are what people remember. | In a long run, does something happen that you didn't predict? |
| 7 | **Something to root for** | Viewers pick a side even when they can't act. Named or colour-coded factions help. | Are there distinct, trackable groups? |
| 8 | **Good pacing** | Too fast is noise; too slow is boring. Many sims let the viewer change speed. | Does something notable happen roughly every 10–30 seconds at default speed? |

## Feedback that helps watching

- Distinct colours per species or civilisation.
- Brief highlights on key events (a death, a city founded, a deception).
- A small history graph (population over time) so rise and fall is visible.
- An event log or "headlines" for the moments a viewer missed.

## Applying it to tier 1 (Game of Life)

Plain Life passes 4 and 5 well but tends to fail 1, 2 and 3: most random starts settle into still lifes and blinkers. Tier 1.5 (magnitude cells) and later species should be judged on whether they fix that.
