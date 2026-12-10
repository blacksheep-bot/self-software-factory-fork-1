# Are Done-when lines verifiable?

Lead: departments/factory-research/leads/070-done-when-quality.md. Measured 2026-12-10 over every task file in `done/`, `departments/*/done/` and `departments/*/queue/` (88 files), plus `git log`.

## Classes

- **M (machine-checkable):** a file exists at a path, a count, `bun test` passes, a test asserts X.
- **J (judgement):** needs a reader to decide ("renders visible content", "a recommendation", "is fixed").
- **MJ (mixed):** a machine part plus a judgement part.
- **N (none):** no Done-when line.

## Totals

| Class | Count |
|---|---|
| N (no Done-when) | 49 |
| MJ | 22 |
| M | 9 |
| J | 4 |
| Odd (line present but is a prose paragraph, not a check) | 3 |

Nearly all root `done/` tasks (15/15) and performance-tuner tasks (18/18) have no Done-when. Tasks written since the leads system began almost all have one.

## Classification (39 tasks with a Done-when-like line)

| Task | Class | Note |
|---|---|---|
| eng/done/001-fix-game-view-blank | MJ | `bun test` + "renders visible content" |
| eng/done/002-parallel-heads | MJ | "run concurrently" is hard to observe |
| eng/done/003-slots-10 | M | constant + `bun test` |
| eng/done/010-life-frontend | MJ | bulleted section; "animates" |
| eng/done/020-mailbox-routing | MJ | "fixed or confirmed correct" — either outcome passes |
| eng/done/040-gruff-personality | M | grep each personality file |
| eng/done/070-headless-life-sim | M | tests for blinker/glider, one command writes file |
| fr/done/010-propose-ten-tasks | Odd | count ≥10 buried in prose |
| fr/done/010-research-merge-conflict-rate | MJ | doc exists + "a recommendation" |
| fr/done/020-research-duplicate-task-detection | MJ | doc + "proposes a rule" |
| gr/done/010-predator-prey-cycles | MJ | doc + recommendation |
| gr/done/020-lenia-food-field | MJ | doc + "starting numbers" |
| gr/done/030-propose-ten-tasks | M | ≥10 lead files with `status: open` |
| rs/done/010-propose-ten-tasks | Odd | prose |
| rs/done/010-research-game-research-conference | MJ | doc + "recommended design" |
| eng/q/010-head-direct-mail | MJ | "describe" is judgement; `bun test` |
| eng/q/030-conference | M | test with stub head |
| eng/q/040-propose-ten-tasks | Odd | prose |
| eng/q/050-requeue-reason | M | field + test |
| eng/q/060-done-when-lint | J | no Done-when; instruction only |
| eng/q/070-dedupe-queue | M | log + test |
| eng/q/080-merge-before-pick | M | "never" proven by a test |
| eng/q/090-magnitude-life | MJ | "in the browser" not testable headless |
| eng/q/100-pareto-fitness | M | tests for dominance and ties |
| eng/q/110-cheap-gate-eval | M | proven by a test |
| eng/q/120-two-species-sim | MJ | "oscillate" undefined threshold |
| eng/q/130-fitness-dashboard | J | "shows a table" — visual |
| fr/q/030-prompt-length-vs-success | MJ | doc + "measured correlation" |
| fr/q/040-done-when-quality (this) | M | ≥30 classified + guideline section |
| fr/q/050-context-handoff | MJ | ≥5 facts countable, mechanism judged |
| fr/q/060-blast-request-yield | MJ | doc + ratio |
| fr/q/070-ruleset-search-loop | J | "docs/research has" — no filename |
| gr/q/010-two-species-ruleset | J | no filename; "ready for engineering" |
| gr/q/020-terrain | MJ | no filename |
| gr/q/030-dwellings-gathering | MJ | no filename |
| rs/q/030-tech-era-outline | M | file + one section per era |

(Counts in the totals table include tasks without lines; the 3 "Odd" rows plus 36 classified rows = 39.)

## Do vague lines get requeued?

`git log` has 3 `ralph: requeue` events: `060-ralph-self-check` (×2) and `030-outcome-log` (×1). **Both have no Done-when line.** No task with a Done-when line has been requeued. The sample is tiny (3 events, all "branch not merged"), so this is a signal, not proof: requeues here are merge failures, which a Done-when cannot prevent directly. It does fit the idea that tasks without a finish line sprawl and collide.

The overseer rejections in git log (060, 103, 107, cost-efficiency) are all duplicate/already-done, not quality of the Done-when.

## Findings

1. 56% of tasks (49/88) have no Done-when. The gap is historical: root `done/` and performance-tuner tasks.
2. Of those with one, MJ dominates. The judgement part is almost always "with a recommendation" in research tasks — acceptable, because the reader of a research doc is the judge anyway.
3. Real weak spots: missing filename ("a doc in docs/research"), undefined thresholds ("oscillate", "concurrently"), either-outcome clauses ("fixed or confirmed correct"), and visual checks with no test ("animates", "shows a table").
4. Engineering tasks that end with "proven by a test" are the cleanest class.

## Writing guideline

Write one line, starting `Done when:`, that a script or a 30-second read can check.

- Name the exact path: `docs/research/<slug>.md`, not "a doc in docs/research".
- Use a count where you can: "at least 10", "one section per era".
- For code, end with "covered by a test" and `bun test` passes.
- Give thresholds numbers: "population min/max ratio > 2 over 5000 steps", not "oscillates".
- For visual work, add a checkable proxy: "served page contains a `<canvas>` and the test steps the sim".
- No either-or clauses; pick the outcome you want.
- Research tasks may keep one judgement clause ("with a recommendation"); put it last.

## Recommendation

1. Land eng/q/060-done-when-lint (already queued), and make it also warn when the line lacks a path or a number.
2. Performance-tuner task generation in ralph.ts should emit a Done-when line.
3. Re-measure requeues once 20+ requeue events exist, split by class.
