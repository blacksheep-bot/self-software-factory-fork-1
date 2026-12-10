# Reducing cost per completed task
status: pursue
## Notes
From standing orders: make the factory more efficient. Analyse budget/iteration logs for which task types cost most and which waste (failed/no-op runs), and how to cut them.
doc: docs/research/task-cost-efficiency.md
Decision: pursue. Measured waste: 8 no-op tuner runs ≈23% of spend; per-task cost logging needed. Proposal: proposals/011-factory-research-to-engineering-task-cost-efficiency.md
Overseer rejected 011 as duplicate of engineering queue 010-cost-gating. Follow-ups (flag no-op runs, sleep when idle) to be proposed after 010 lands and logs/tasks.jsonl has data.
Overseer rejected iteration-cost-log proposal (dup of engineering 020-outcome-log); add duration there later if needed.
