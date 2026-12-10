# Iteration / failure cap

Add a cap on consecutive iterations with errors (e.g. 5): write STOP with the reason, like the daily budget does. Keeps a broken loop from burning budget.

## Outcome

Already implemented: circuit breaker in ralph.ts (FAIL_LIMIT=3, logs/failures.json) writes STOP after consecutive failing iterations. No change needed.
