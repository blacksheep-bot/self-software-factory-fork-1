# Gate recurring tasks and log cost per task

From docs/research/task-cost-efficiency.md, recommendations 1 and 2.

1. In ralph.ts, when reaping a slot, append `{time, task, cost, outcome}` to `logs/tasks.jsonl`.
2. Don't start a `*-performance-tuner.md` task unless at least 15 iterations have been logged since the last tuner run (read logs/tasks.jsonl). Skip it, don't block it.
