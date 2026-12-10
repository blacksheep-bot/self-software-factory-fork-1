# Stopping and budget

Lead: PLAN.md gap 2. Nothing limits cost or iterations, and nothing says when the loop halts or asks the human.

## How agent loops limit and stop themselves

- **Per-run caps.** Each agent call gets a hard ceiling: turns, tokens, dollars or wall-clock time. SWE-agent and OpenHands cap cost and iterations per task. The `claude` CLI has `--max-budget-usd`, and `--output-format json` reports `total_cost_usd`, so ralph.ts can both cap and measure each run.
- **Global budget.** A running total (per day, or since the human last checked in) is kept in a file. When it's spent, the loop stops starting new work. This is the cheapest guard against a runaway loop.
- **No-progress detection.** The usual failure is not one expensive run but many runs that do nothing: the same task stays queued, the same error repeats, or the diff is empty. Loops count retries per task and give up after N.
- **Circuit breaker.** After K consecutive failures (non-zero exit, failed gate, failed push), stop the whole loop rather than keep burning budget.
- **Escalate, don't guess.** When a stop rule fires, the loop writes a short note for the human (what stopped, why, what's needed) and waits. A human clears it by deleting or answering the note. Devin and similar tools pause and ask rather than abandon silently.
- **Kill switch.** A file the human can create (e.g. `STOP`) that the loop checks first, so they can halt it without killing processes.

## Recommendation for ralph.ts

All state lives in one file, `logs/budget.json`, committed with each iteration.

1. **Kill switch.** If `STOP` exists at the repo root, log it and sleep. Check this first.
2. **Per-run cap.** Pass `--max-budget-usd` (start at $2) to every `claude -p` call. Use `--output-format json` and add `total_cost_usd` to the running total and the iteration log.
3. **Daily budget.** Keep a per-day total (start at $20). When it's spent, write `STOP` with the reason and stop.
4. **Per-task retries.** Count attempts per task file. After 3 attempts without the task moving to done, move it to `departments/<dept>/blocked/` (or `queue/blocked/`) and add a note to the human inbox explaining why.
5. **Circuit breaker.** After 3 iterations in a row with errors (non-zero claude exit, or later the verification gate failing), write `STOP` with the last errors.
6. **Escalation channel.** Escalations go to `outbox/` as short markdown notes, so they're separate from human-to-factory `inbox/`. The status dashboard (engineering 030) should show `STOP` and `outbox/` first.

Start with 1, 2 and 3: they are small and stop the worst outcome (unbounded spend). Add 4 and 5 once the verification gate (engineering 040) exists, since it produces the failures they count.

## Proposal

Engineering task queued: `departments/engineering/queue/050-stopping-and-budget.md`.
