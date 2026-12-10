# Do blast requests produce useful work?

Lead: departments/factory-research/leads/090-blast-request-yield.md. Measured on 2026-12-10 at commit beb2dc9.

## Method

A "blast" asked every department to propose ten or more tasks. I took the files each department's propose-ten commit added (9e6833d factory-research, a7d6231 religious-scholars, 9cb4e86 game-research) and followed each one forward: proposal → overseer decision (ae9043c, 2a603eb) → queue task → done/ or blocked/. Engineering queued its propose-ten task (963560d) but hasn't run it, so it produced nothing yet.

"Abandoned" means it was dropped after being accepted: deleted from a queue or moved to blocked/ without finishing. "Rejected" means the overseer turned down the proposal before it became a task.

## Results

34 items came out of blasts.

| Source | Items | Done | Queued / open | Rejected | Abandoned |
|---|---|---|---|---|---|
| factory-research leads (040–090) | 6 | 6 (counting this task) | 0 | 0 | 0 |
| factory-research proposals (101–105) | 5 | 0 | 4 (engineering 050–080) | 1 (103, duplicate) | 0 |
| religious-scholars proposals (106–116) | 11 | 4 (game-research 010/020/030, religious-scholars 030) | 6 (engineering 090–130, factory-research 070) | 1 (107, already done) | 0 |
| game-research leads (040–150) | 12 | 0 | 12 (all still `status: open`) | 0 | 0 |
| **Total** | **34** | **10** | **22** | **2** | **0** |

- **Done to abandoned: 10 to 0.** No accepted blast task has been abandoned. 2 of 34 (6%) were rejected at the proposal stage, and both rejections caught a real duplicate.
- Work that stays inside a department gets done quickly. Every factory-research lead was researched, and so were 3 of the 3 game-research tasks the religious scholars proposed.
- Cross-department work into engineering is stuck. All 9 blast tasks headed for engineering are still queued, on top of engineering's own 040-propose-ten-tasks and pre-blast items 030-conference and 030-outcome-log.
- Leads without a queue task go nowhere. None of game-research's 12 leads has become a queue task, and the game-research queue is now empty.
- Blasts also generate follow-on work. For example, the context-handoff research led to engineering 140-facts-handoff.

## Recommendation

Blasts produce useful work and have a low waste rate, so keep them. But don't send another blast to engineering, and cancel engineering/queue/040-propose-ten-tasks: engineering already has about 13 queued tasks and is the bottleneck. Instead, ask game-research to turn its open leads into queue tasks; that department is idle while 12 leads are waiting. Measure again once engineering's queue drops below 5 tasks, to see whether the accepted tasks still get done rather than going stale.
