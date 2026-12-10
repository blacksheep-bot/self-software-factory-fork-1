# Task outcome measurement

Goal: cheap, automatable signals that a completed task delivered value, so heads can prioritise by outcome rather than activity.

## What exists today (measured 2026-12-10)

- Git: 137 commits, 45 merges, 38 tasks in `departments/*/done/`. Only 1 commit looks like a follow-up fix ("Fix mailbox routing"); 0 reverts.
- Overseer: 8 overseer commits, 3 mention rejection (one confirmed duplicate: task-cost-efficiency vs engineering 010-cost-gating).
- `proposals/` is empty: accepted/rejected proposals are not kept as files, so acceptance rate is only recoverable from commit messages.
- Logs: `failures.json` (streak/recent), `status.json` (slot state), `iterations.md` (per-run cost/merges/errors). None link an outcome back to a task id.
- Tests: 3 test files (`prioritise`, `route`, `slots`).

## Candidate signals

| Signal | Source | Cost | Meaning |
|---|---|---|---|
| Reverted | `git log --grep='^Revert'` mentioning task branch | trivial | negative value |
| Follow-up fix | commit touching same files within N merges whose message matches fix/bug | cheap | partial failure |
| Merge failed / blocked | `iterations.md` "blocked" + `failures.json` | trivial | wasted spend |
| Proposal rejected / duplicate | overseer commit messages | trivial | wasted research |
| Tests green after merge | `bun test` exit code in merge step | cheap | baseline quality |
| Tests added | diff adds `*.test.ts` | trivial | durable value |
| Files later touched | survival of task's lines (`git blame`) after K merges | moderate | lasting value vs churn |

## Recommendations

1. In the merge step of `ralph.ts`, append one JSON line per task to `logs/outcomes.jsonl`: task path, branch, merge sha, cost, `bun test` pass/fail, tests added (bool), files changed.
2. A periodic scorer (cheap script, no LLM) back-fills `reverted` and `followup_fix` by scanning later commits for reverts of the sha and fix commits touching the same files within 10 merges.
3. Overseer writes rejections as files in `proposals/rejected/` (with reason: duplicate, out-of-scope) so rejection rate per department is countable.
4. Heads read a per-department summary (merged, reverted, follow-up-fixed, rejected, $ per merged-and-surviving task) when prioritising.

Caveat: sample is tiny (1 fix, 0 reverts); signals mostly matter as the factory grows. Measure first, gate later.
