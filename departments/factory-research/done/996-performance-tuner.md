# Performance tuner review (rerun 3)

Review `logs/iterations.md` (gitignored: read it from the main checkout, `/workspace/persistence/self-software-factory-fork-1/logs/`, not your worktree; also `budget.json`, `failures.json` there) (costs, errors, which tasks ran). If the evidence supports it, adjust `tuning.json`:
- `maxSlots`: concurrent workers (capped at slots.ts MAX_SLOTS).
- `agentsPerDepartment`: map of department (e.g. `engineering`, `bootstrap`) to max concurrent workers; omitted departments are uncapped.
- `personalitySlots` / `personalityChars`: agent personality size.

Record the reasoning in the commit message. Then re-add this task to this queue with a higher number so it runs again occasionally.
