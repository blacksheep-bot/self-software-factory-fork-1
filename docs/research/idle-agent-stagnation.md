# Idle agent stagnation

Lead: departments/factory-research/leads/010-idle-agent-stagnation.md. Agents consider themselves done and stagnate. How should heads make useful work when queues empty?

Related docs, not repeated here: stopping-and-budget.md (when to halt), verification-before-merge.md.

## Evidence (logs/iterations.md, 60 entries, 2026-12-10)

- **Queues drain and stay empty.** Engineering, game-research and religious-scholars queues are all empty. Game-research has no leads at all, so nothing will ever restart it.
- **Workers often do nothing.** 23 of 53 worker passes logged `started: none`.
- **Busywork stands in for work.** 8 of the 11 tasks in factory-research/done are performance-tuner reviews. The latest one ended in "no tuning change". A repeating task that finds nothing to do is stagnation that looks like activity.
- **Heads rarely run.** Only 7 head runs in 60 entries. ralph.ts skips a head whose queue is empty and who ran in the last hour (`recentlyIdle`). When a head does run with no mail and an empty queue, its prompt only says to prioritise the queue. Nothing asks it to make new work.
- **The human had to step in.** The standing order that opened this lead came from the human, not from any agent noticing the stall.

## Why agents stop

1. **Done is defined by the queue.** The prompts tell agents to finish the task and stop. Nobody owns the question "what is the next most valuable thing?" once the queue is empty.
2. **Goals have no gap you can measure.** head.md goals are prose. Without a number to move, an empty queue looks the same as success.
3. **Only research heads make leads.** Engineering and game-research have no rule that turns a goal into tasks.
4. **Recurring tasks get no check.** The performance tuner re-queues itself whether or not it changed anything.

## How other agent loops handle this

- **Backlog grooming / OKRs.** Work comes from the gap between a target metric and its current value, not from a list.
- **AutoGPT/BabyAGI-style task creation.** After each task the agent proposes follow-ups. Without a goal filter this drifts, so it needs a priority step.
- **Voyager-style curricula.** An "automatic curriculum" proposes the next task from what has been done and what failed.

What they share: making new work is an explicit step with its own prompt, fed by a measurable target.

## Recommendations

1. **Give every head an "empty queue" duty (ralph.ts head prompt).** When the queue is empty, the head must add 1 to 3 tasks that move its goal forward, each with a done-when line. Or it writes `departments/<d>/idle.md` giving its reason (for example, "goal met: <evidence>"). Silence is not allowed.
2. **Put measurable targets in head.md.** Each goal gets one or two metrics and a target, such as "tier-1 fitness metric ≥ X" or "worker passes with started: none < 20%". Heads compare current against target to pick tasks.
3. **Add a factory-level metric to status.json: idle ratio.** This is the share of the last N worker passes with `started: none`. Above 40%, the next iteration runs the head of the department with the most open goal gap, even if it ran recently (this overrides `recentlyIdle`).
4. **Gate recurring tasks on outcome.** A recurring task (like the performance tuner) re-queues itself only if its last run changed something, or after a backoff that doubles after each run with no change.
5. **Give non-research heads leads too.** Use the same leads/ pattern for engineering and game-research (for example, game-research leads from playtest findings). That way there is always a pool to draw from.
6. **Check after every task.** Worker prompts end with: "Name one follow-up this work revealed, or write 'none' with a reason." The head triages these.

Measure before and after: track the idle ratio and the share of done tasks that were recurring no-ops. Success is idle ratio < 20% and no-op recurring tasks < 25% of done tasks.
