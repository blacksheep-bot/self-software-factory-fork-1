# Colour cells by lineage (inherited drifting hue)

See docs/research/colour-by-lineage.md (recommendation A). Each live cell stores a hue. Seed 6 founder hues spaced evenly. A newborn takes the circular mean of its parents' hues plus random ±2°. Render with that hue. Make δ and the founder count constants.

Done when: the Life view shows coloured families, and a test checks that hue is inherited and the drift is bounded.
