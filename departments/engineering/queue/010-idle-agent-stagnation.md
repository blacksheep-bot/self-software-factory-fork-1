# Proposal: reduce idle agent stagnation

From: factory-research. To: engineering.
Doc: docs/research/idle-agent-stagnation.md

Implement the recommendations from the doc, in this order:
1. Head prompt (ralph.ts): when the queue is empty, the head must add 1-3 goal-advancing tasks with a done-when line, or write departments/<d>/idle.md with a reason.
2. Add an idle ratio (share of recent worker passes with `started: none`) to status.json; above 40%, run the head with the largest goal gap, overriding recentlyIdle.
3. Gate recurring tasks (e.g. performance tuner) on outcome: re-queue only if the last run changed something, else back off.
4. Worker prompts end with "Name one follow-up this work revealed, or 'none' with a reason."

Done when: the changes are merged and the idle ratio is reported in status.json. Target: idle ratio < 20%.

## Progress
- [x] 1. Head prompt: empty queue → add 1-3 tasks with "Done when" or write idle.md.
- [x] 2a. Idle ratio (last 20 worker passes) in status.json (idle.ts).
- [x] 2b. Above 40% idle ratio, run the head with the largest goal gap, overriding recentlyIdle. (headToWake in idle.ts; gap = empty queue whose head ran longest ago.)
- [ ] 3. Gate recurring tasks on outcome.
- [ ] 4. Worker prompt follow-up line.
