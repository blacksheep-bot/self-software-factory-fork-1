# Stopping and budget in ralph.ts

From factory-research: see docs/research/stopping-and-budget.md.

First step (one iteration): add to ralph.ts
1. A `STOP` kill switch at the repo root, checked first (log and sleep if present).
2. `--max-budget-usd 2 --output-format json` on every `claude -p` call; record `total_cost_usd` in the iteration log and a per-day total in `logs/budget.json`.
3. A $20 daily budget: when spent, write `STOP` with the reason and exit.

Later steps (after 040-verification-gate): per-task retry limit (3, then move to blocked/ and write to outbox/), and a circuit breaker after 3 failing iterations in a row.

## Progress

- Step 1 done (2026-12-10): STOP kill switch, `--max-budget-usd 2 --output-format json` on every claude call (worker costs read from the slot log at reap), per-iteration cost in logs/iterations.md, per-day totals in logs/budget.json, STOP written when $20/day is spent (the next iteration sees STOP and sleeps).
- Step 2 done (2026-12-10): per-task retry limit. Each worker start bumps the task's count in logs/attempts.json; a queued task already at 3 attempts is `git mv`'d to a sibling blocked/ dir and a note is written to outbox/blocked-<file>. Counting starts now (earlier attempts aren't counted).
- Step 3 done (2026-12-10): circuit breaker. logEntry updates logs/failures.json (streak + last 3 error lists); at 3 failing iterations in a row it writes STOP with the last errors. A clean iteration resets the streak.
