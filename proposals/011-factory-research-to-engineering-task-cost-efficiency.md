# Proposal: cut no-op spend and log cost per task

From: factory-research. To: engineering.
Doc: docs/research/task-cost-efficiency.md

On 2026-12-10 the performance tuner ran 8 times with no change, about 23% of the day's spend. Asks, in order:

1. Gate the performance tuner on new data: ralph.ts skips launching it unless at least ~15 iterations have been logged since its last run.
2. Log cost per task: when a slot is reaped, append `task`, `cost`, `outcome` (merged / no-op / failed) to `logs/tasks.jsonl`.

Later, optional: flag no-op runs, and sleep instead of running only recurring tasks when idle (see doc).
