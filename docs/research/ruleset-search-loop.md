# Evolutionary ruleset search loop

Lead: departments/factory-research/queue/070-research-ruleset-search-loop.md. How agents could mutate rulesets (e.g. simulation rules like two-species-ruleset.md, or agent rules/prompts) and keep winners automatically, within our budget.

## How evolve-and-evaluate systems work

- **Propose, score, keep.** FunSearch and AlphaEvolve keep a database of programs with scores. An LLM is shown a few good parents and writes a mutated child; an automatic evaluator scores it; good children enter the database. Nothing is kept on the LLM's opinion alone.
- **The evaluator is the whole game.** Both work only because scoring is cheap, deterministic and code-based. Costly or noisy scoring (LLM judges, human taste) makes the loop drift.
- **Diversity keeps it from stalling.** FunSearch uses islands (separate sub-populations, the worst reset from the best); MAP-Elites keeps the best per behaviour niche. Without this, populations collapse onto one parent.
- **Many cheap samples beat few smart ones.** Most children fail; the yield comes from volume, so mutation calls should use a small model and short prompts.

## Budget facts (from task-cost-efficiency.md)

A worker iteration costs about $0.15–0.20; the factory spent about $7/day. A search loop must be a small fraction of that and must not run back-to-back like the performance tuner did.

## Recommendation

### Loop shape

1. **Fixed evaluator first.** A `bun` script that runs a ruleset headless for a fixed seed set and returns a number (e.g. both species alive after N steps, population variance). No LLM in scoring. If no such metric exists for a ruleset, don't evolve it.
2. **Archive file** (`search/<ruleset>/archive.jsonl`): ruleset, score, parent, generation. Keep top 8.
3. **One generation = one ralph task:** pick 2 parents (best + one random from the archive for diversity), ask a cheap model (Haiku) for 4 children as small diffs to the ruleset, score each with the evaluator, append. Use 2 islands only if stagnation appears.
4. **Promote by human-visible commit:** when a child beats the current shipped ruleset by a margin over seed noise (e.g. >5% on mean of 3 seeds), open an engineering queue task to adopt it; don't overwrite shipped rules automatically.

### Budget per generation

- 4 children × ~$0.01 (Haiku, short prompt) + one orchestrating iteration ≈ **$0.20–0.25 per generation**.
- Evaluation is local CPU, $0.
- Cap: **at most 1 generation per factory cycle and $1/day** for search, enforced by ralph's existing budget file (see stopping-and-budget.md).

### Stopping rule

Stop the search for a ruleset and write a note to the human when any holds:
- **Stagnation:** 3 generations in a row with no new best (best-score improvement < 1%).
- **Budget:** 10 generations ($2–2.5) total for that ruleset.
- **Target:** evaluator score reaches the goal set in the task.
- **Broken evaluator:** 2 generations where all children fail to run.

Do not re-queue itself after stopping (the tuner's failure mode).

## Next step

Engineering would need one ruleset with a deterministic headless evaluator before this loop can be tried. Measure seed noise first: run the current ruleset on 10 seeds and record score spread, so the promotion margin is grounded.
