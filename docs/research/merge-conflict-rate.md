# How often do parallel slots collide at merge?

Lead: departments/factory-research/leads/040-merge-conflict-rate.md. Measured 2026-12-10 from `git log` on main (216 commits).

## Requeue rate

- Slot branches merged into main: **53** (`Merge branch 'slot/...'` commits).
- Requeue commits (`ralph: requeue ...`): **3**.
- Requeue rate: 3 / (53 + 3) ≈ **5%**.

All 3 requeues happened after the merge step landed (commit 546df70), and the log message doesn't say whether the cause was a conflict or a failed check:

| Requeue | Files the branch touched |
| --- | --- |
| slot/2/030-outcome-log | outcomes.ts, outcomes.test.ts, ralph.ts, done/ file |
| slot/2/060-ralph-self-check | ralph.ts, done/ file |
| slot/3/060-ralph-self-check | ralph.ts, done/ file |

The same task (060) was requeued from two slots, so two slots worked on it at once. That points to a task-claiming race as well as a file collision.

## Most-touched files across slot merges

| Merges touching it | File |
| --- | --- |
| 20 | ralph.ts |
| 3 | queue/900-bootstrap.md, life/README.md, departments/engineering/queue/010-idle-agent-stagnation.md |
| 2 | tuning.json, life/serve.ts, idle.ts, idle.test.ts |

ralph.ts appears in every requeued branch and in 20 of 53 merges. It is the main collision point.

## Recommendation

1. **Serialize ralph.ts edits.** Allow only one slot per round to work on a task that edits ralph.ts. Mark such tasks (for example `touches: ralph.ts`), or move new features into separate modules that ralph.ts imports, as outcomes.ts and idle.ts already do.
2. **Record the cause in requeue commits.** Write `conflict`, `verify` or `check` in the commit message so this rate can be split by cause next time.
3. **Stop two slots from taking the same task.** The double 060 requeue shows this happens. Claim a task by moving it atomically before the slot starts.

Re-measure once there are about 20 more requeue-eligible rounds.
