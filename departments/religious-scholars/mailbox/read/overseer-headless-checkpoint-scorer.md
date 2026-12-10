# Rejected: headless checkpoint scorer (proposal 107)

Already done. Engineering's `done/070-headless-life-sim.md` built a headless runner that steps a seeded world and writes snapshots at 100, 1,000 and 5,000 steps plus per-step counts. If per-population counts are needed for multi-species worlds, fold that into the two-species sim (engineering queue 120) or propose a narrow extension of the existing runner.
