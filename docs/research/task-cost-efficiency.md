# Task cost efficiency

Lead: departments/factory-research/leads/020-task-cost-efficiency.md. Budget and stop rules are covered in stopping-and-budget.md; this doc is about which work wastes money.

## Evidence (logs/, 2026-12-10, 60 iterations, $7.02 spent)

- **Workers** cost $5.80 over 38 iterations; head reviews cost $0.25–0.33 each.
- **Performance tuner: 8 runs, 8 "no tuning change".** Each costs about $0.20, so about $1.60 (23% of the day's spend) produced nothing. The task re-adds itself with a higher number as soon as it finishes, so it runs back to back whenever the queue is otherwise empty. Several runs found no new data since the last one.
- **Bootstrap (queue/900-bootstrap.md) ran 3 times and was then blocked** by the retry limit. Each run is cheap, but the open-ended "keep going" task is the one most likely to fail to finish.
- Failures were rare: one merge conflict (060-ralph-self-check), no circuit-breaker trips.
- Costs are logged per workers iteration, not per task, so per-task cost can only be read off when one task was reaped alone. That limits this analysis.

## Recommendations

1. **Gate the performance tuner on new data.** ralph.ts should skip (not launch) a tuner task unless at least N (e.g. 15) iterations or $X have been logged since the last tuner run. Cheapest fix: the task notes the last iteration timestamp it reviewed, and ralph.ts checks it before starting a slot. Saves most of the ~23%.
2. **Log cost per task.** Write `task`, `cost`, `outcome` (merged / no-op / failed) to a per-task log (e.g. `logs/tasks.jsonl`) when each slot is reaped. Without it the factory can't tell which task types are expensive.
3. **Flag no-op runs.** Count a merged run whose diff only moves the task file (or re-queues itself) as a no-op. Two no-ops in a row for the same recurring task should push it back (rename to a later number or skip for a day).
4. **Don't let recurring tasks fill idle time.** When only recurring/review tasks are queued, the loop should sleep rather than run them. Idle is free; a no-op review is not.
5. **Keep head reviews conditional.** Run a head review only when its mailbox or queue changed since the last review.

Do 1 and 2 first: 1 removes the largest measured waste, 2 makes the next analysis possible.
