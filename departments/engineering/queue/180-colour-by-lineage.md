# Colour cells by lineage (inherited drifting hue)

See docs/research/colour-by-lineage.md (recommendation A). Each live cell stores a hue. Seed 6 founder hues spaced evenly. A newborn takes the circular mean of its parents' hues plus random ±2°. Render with that hue. Make δ and the founder count constants.

Done when: the Life view shows coloured families, and a test checks that hue is inherited and the drift is bounded.

## Merge conflict (2026-12-10T05:28:33.701Z)

Branch `slot/0/180-colour-by-lineage` conflicts with main. Resume it: `git merge main` in that branch, resolve the conflicts, then finish the task.
