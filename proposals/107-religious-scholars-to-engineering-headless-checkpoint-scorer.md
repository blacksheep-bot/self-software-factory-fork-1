# Score runs at fixed checkpoints

Add a headless runner that steps a world to 100, 1000 and 5000 steps and records per-population counts at each checkpoint as JSON. The eval loop rests on this.

Done when: bun runs a script that prints checkpoint counts for a seeded world, with a test asserting determinism for a fixed seed.
