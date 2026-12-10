# Outcome log per merged task

From docs/research/task-outcome-measurement.md (recommendations 1-2): in ralph.ts merge step, append a JSON line to logs/outcomes.jsonl (task, branch, merge sha, cost, bun test result, tests added, files changed). Add a no-LLM scorer that back-fills reverted/followup_fix. Keep it small; add a test.
