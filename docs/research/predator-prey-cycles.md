# Two-species predator-prey rules that cycle

Lead: `departments/game-research/leads/010-predator-prey-cycles.md`. Tier 3 goal: two species with a visible rise and fall that doesn't end in extinction. Judged against `docs/fun-criteria.md` (numbers 1–8 below). Written from known literature; no playtests yet, so every "passes" here is a prediction to check headless.

## Candidates

### 1. Wa-Tor (Dewdney, 1984)

Fish and sharks move on a toroidal grid. Fish breed after a set age. Sharks eat adjacent fish, gain energy, starve at zero, and breed after a set age.

- **Tunable numbers:** fish breed age (~3), shark breed age (~10), shark starve time / energy per fish (~3), starting densities, grid size.
- **Cost:** O(cells) per tick with random update order. Cheap, but each agent needs its own age and energy, so it isn't a pure array convolution.
- **Fun criteria:** 1, 2 (clear boom-and-bust waves), 4 (two colours, obvious), 5 (sharks visibly chase fish fronts), 7, 8. Medium on 3 and 6.
- **Avoiding extinction:** spatial refuges. Prey survive in pockets the predators haven't reached yet. Small grids (<~60×60) or high shark breed rates often wipe out one species. Use a large torus and keep starvation time short.

### 2. Spatial (lattice) Lotka-Volterra

Each cell is empty, prey or predator. Each tick, pick random neighbour pairs: prey + empty → prey reproduces (rate σ); predator + prey → prey becomes predator (rate λ); predator dies (rate μ).

- **Tunable numbers:** σ, λ, μ, plus diffusion/swap rate.
- **Cost:** cheapest. Three states, no per-agent memory. Fits the existing grid code.
- **Fun criteria:** 1, 2 (local oscillations, spiral waves), 4, 5, 7. Weak on 8: global counts damp to a noisy steady level on large grids, so rise and fall becomes local (waves) instead of global (the history graph flattens).
- **Avoiding extinction:** stochastic spatial coexistence is robust above a critical λ. Below it, predators die out (an absorbing-state phase transition). Easy to stay safely on the right side of that line.

### 3. Multi-channel Lenia / reaction-diffusion

Two continuous fields (prey, predator), each with growth kernels. Predator growth depends on local prey density; prey decays where predators are dense. Related to predator-prey reaction-diffusion (Rosenzweig-MacArthur PDEs), which make Turing patterns and chasing spirals.

- **Tunable numbers:** kernel radii, growth centres and widths per channel, cross-channel weights, dt. That's a lot of knobs.
- **Cost:** highest. Convolutions each tick (FFT or wide kernel). Fine on a GPU; slow on the headless CPU eval.
- **Fun criteria:** 1, 3, 6 (beautiful, organic surprises). Weak on 4 and 5: blurry fields are harder to read than "red ate blue".
- **Avoiding extinction:** depends on the parameters and is fragile. Most random settings die out or saturate. Would need the fork-and-score tuner loop just to find a cycling regime.

### 4. Magnitude Life + predator channel (hybrid)

Extend tier 1.5 magnitude cells (`docs/research/magnitude-life.md`) with a second magnitude: predators gain from neighbouring prey and decay otherwise.

- **Tunable numbers:** conversion rate, predator decay, prey growth, neighbourhood weights.
- **Cost:** low, reusing tier 1.5 code.
- **Fun criteria:** probably 1, 2, 4, 7. Untested.
- **Avoiding extinction:** add a small prey regrowth floor (the "nature recolonisation" check from the roadmap) so prey always come back.

## Recommendation

**Wa-Tor, with one tweak taken from #4: a tiny prey regrowth chance on empty cells.**

Why: it is the one candidate known to give a global boom-and-bust you can see on a population graph (criterion 2, the reason tier 3 exists). It's also readable (4, 5) and cheap. The regrowth floor guards against the prey crash killing everything. It also gives the cheap "nature recolonises in N ticks" check that the eval cascade wants. Lattice Lotka-Volterra is the fallback if per-agent state proves awkward.

Starting numbers to tune: 200×200 torus, fish breed 3, shark breed 10, shark energy +3 per fish / −1 per tick, prey regrowth 0.0005 per empty cell per tick, 30% fish / 5% sharks.

Scoring for the tier: both species above 0 at 5,000 ticks, and at least 3 shark-population peaks with prey peaks leading them.
