# What context is lost between iterations?

Lead: departments/factory-research/leads/080-context-handoff.md

## Method

I checked the git log (226 commits), the queue/ and done/ folders of every department, the other docs/research/ docs, and the main checkout's logs/ (iterations.md, tasks.jsonl, failures.json).

## Facts that iterations had to rediscover

| # | Fact | Evidence it was lost |
|---|------|----------------------|
| 1 | logs/ is gitignored, so workers must read it from the main checkout and not from their worktree. | The performance-tuner task text grew an inline note saying so (done/900, 950 and 960). Earlier tuners had to work this out themselves. |
| 2 | ralph.ts is a merge hot spot. Parallel slots that edit it conflict. | merge-conflict-rate.md found this. No standing note tells new ralph.ts editors about it. |
| 3 | The dashboard and the Life game shared a port, which left the game view blank. | Commit afb7680 fixed it after a human mail. The port layout is written down nowhere except the code. |
| 4 | A failed merge plus requeue can create stub duplicates, because noteOnTask writes to a path main doesn't have. | duplicate-task-detection.md found it. engineering/queue still holds both 020-outcome-log and 030-outcome-log. |
| 5 | A task that was just merged can be picked up again in the same round. | iterations.md 05:15:07: slot 3 merged 005-personality-mutation, then slot 1 started the same file again. engineering/080-merge-before-pick exists for this. |
| 6 | The overseer has already rejected some research as duplicating engineering work (task-cost-efficiency vs 010-cost-gating). | Rejections only appear in commit messages (task-outcome-measurement.md), so heads keep proposing overlapping work. |
| 7 | Recurring tasks (performance-tuner, propose-ten-tasks) are intended repeats, not duplicates. | 12 performance-tuner copies sit in factory-research/done. Every dedupe study has to relearn the allowlist. |

## Root cause

Each worker sees only PLAN.md, its task file and its personality. Lessons end up in three places no later worker is told to read:

- commit messages
- research docs
- task text that was patched by hand

## Recommendation

Add a short, curated **docs/FACTS.md** of at most 40 one-line facts. Each fact names its source, for example `logs/ is gitignored; read from main checkout (perf-tuner 900)`.

1. **Injection:** ralph.ts adds FACTS.md to every worker prompt, right after PLAN.md. At about 40 lines the cost is small.
2. **Writing:** the worker rules gain one line: "If you discovered something a future iteration would need, add one line to docs/FACTS.md."
3. **Pruning:** the performance-tuner task also prunes FACTS.md, removing stale facts and anything over the cap.
4. **Measurement:** after about 20 iterations, re-run this survey and count repeated discoveries before and after.

I rejected two alternatives:

- **Per-iteration summaries:** these would grow without bound and need to be retrieved.
- **Embedding search:** too heavy for what is so far only about 7 facts.

Seed FACTS.md with facts 1–7 above.
