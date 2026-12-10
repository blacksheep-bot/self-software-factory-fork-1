# Seed gallery: can a grid of 9 seeds show that runs differ?

Lead: `departments/game-research/leads/140-seed-gallery.md`. Serves fun criteria 3 (runs differ) and 7 (something to root for: the viewer picks a world). Also helps 1, because dead seeds can be skipped.

## Prior art

- **Golly / LifeViewer pattern browsers:** thumbnails of named patterns. They work because each pattern is hand-picked to look different. Random soups are not.
- **Lenia "zoo" (Chan, 2019):** a grid of creature thumbnails found by search. Distinct species, so the grid reads at a glance.
- **Picbreeder / Electric Sheep:** show several variants, the viewer picks one. The pick itself is the fun; viewers like choosing even with no control afterwards.
- **Spore / No Man's Sky galleries:** a picker is only fun if the options look different.

## Headless experiment

9 seeds each, using the existing sims (`life/life.ts`, `life/wator.ts`). "Distinct" means a seed's headline number differs by more than 20% from every other seed.

| sim | N ticks | headline numbers across 9 seeds | distinct | notes |
|-----|---------|-------------------------------|----------|-------|
| Life 64×64 | 100 | live 242–401 | 0 | all look like busy soup |
| Life 64×64 | 500 | live 148–288 | 0 | |
| Life 64×64 | 2000 | live 114–151 | 0 | 8 of 9 settled into still lifes and blinkers |
| Wa-Tor 100×100 | 300 | fish 3396–10000, sharks 0–1410 | 1 | 4 of 9 seeds: sharks extinct, fish fill the board |
| Wa-Tor 100×100 | 1000 | fish 2490–10000, sharks 0–1111 | 2 | same 4 dead-shark seeds |

Cost: all 9 Wa-Tor worlds for 1,300 ticks total took about 4.5 s headless. Pre-running 9 thumbnails to N=300 in the browser is about 1 s. Rendering 9 small canvases is cheap.

What this shows:

- **Plain Life fails.** 9 random soups look the same at every N. A gallery would show nine grey speckles. It does not serve criterion 3.
- **Wa-Tor splits into two kinds of seed:** "sharks died, fish carpet" (4/9) and "still cycling" (5/9). Those two kinds are easy to tell apart, but the live seeds look alike, and the dead ones are the boring ones. So the gallery is only useful as a filter.

## Candidates

| option | tunable numbers | cost | criteria served |
|--------|-----------------|------|-----------------|
| A. Raw 3×3 thumbnail grid at tick N | N (300), grid size, thumbnail px (96) | small: one page and 9 workers or a loop | 7 a little; 3 not for Life |
| B. Grid plus filter: drop dead/settled seeds and refill | death test (species = 0 or settled), max retries (20) | small on top of A | 1, 7 |
| C. Grid plus a sparkline under each thumbnail | sparkline length (N ticks) | small; reuse `population-sparkline` work | 2, 3: the curves show the differences that end-state images hide |
| D. Pick seeds for diversity (sample 30, show the 9 most different by peak count, period, final ratio) | sample size (30), feature weights | medium | 3 strongly, 6 |

## Recommendation

Build **B + C** on the Wa-Tor (two-species) view, not on plain Life. Pre-run 9 seeds to N=300, drop seeds where a species died and refill them, and show each thumbnail with its population sparkline. Clicking a thumbnail opens that seed in the main viewer.

Why: the experiment shows end-state pictures alone don't separate runs. The history curves (peak timing and size) are where seeds differ. A filter removes the boring half of seeds before the viewer sees them. Leave D until B + C has been playtested: if viewers still say "they all look the same", that is the signal to add diversity selection.

Not worth it for plain Life: criterion 3 needs a richer ruleset first.
