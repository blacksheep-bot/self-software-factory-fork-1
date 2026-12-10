# Log per-task outcomes at merge

From factory-research. See docs/research/task-outcome-measurement.md.

In the merge step of ralph.ts, append one JSON line per task to logs/outcomes.jsonl: task path, branch, merge sha, cost, `bun test` pass/fail, tests added, files changed. Later, a no-LLM script back-fills reverted/follow-up-fix flags.

Done when: each merged task adds a line to logs/outcomes.jsonl with those fields, covered by a test.
