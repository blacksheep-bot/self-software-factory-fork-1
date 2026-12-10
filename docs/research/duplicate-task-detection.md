# Duplicate task detection

Lead: departments/factory-research/leads/050-duplicate-task-detection.md

## Method

Stripped the numeric prefix from every file in `departments/*/queue` and `departments/*/done`, then counted repeated slugs. Checked git history for the outcome-log pair.

## Current counts (2026-12-10)

| Slug | Copies | Live duplicate? |
|---|---|---|
| performance-tuner | 13 (12 done, 1 queued) | No. A recurring task that re-queues itself on purpose |
| propose-ten-tasks | 4 (one per department) | No. Same task in different departments |
| stopping-and-budget | 2 (engineering done, factory-research done) | No. A research task and its engineering follow-up |
| outcome-log | 2 (engineering queue: 020 and 030) | **Yes. The only real duplicate** |

So there is 1 real duplicate among 18 queued tasks. The other 3 repeated slugs are intended.

## Root cause of the outcome-log duplicate

- `020-outcome-log.md` was added by fdd8028 (factory-research proposal).
- `030-outcome-log.md` was added by ef18bba, `ralph: requeue ... (slot/2/030-outcome-log not merged)`. It holds only a merge-conflict note, not the task body.

The slot branch worked on a renamed copy (`030-`) that main never had. When the merge failed, `noteOnTask` (ralph.ts:384) appended the note to a path missing on main, which created a stub file. The duplicate came from ralph's requeue, not from a head proposing the same work twice.

## Recommendation

1. **Prevent it at the source:** in `noteOnTask`, if the task file does not exist on main, look for a queued file with the same slug and append the note there. Never create a new file.
2. **Detection rule** (already queued as engineering/070-dedupe-queue): at startup, flag any two files **in queue/ dirs** with the same slug in the **same department**. Ignore `done/`, and ignore slugs on an allowlist of recurring tasks (`performance-tuner`, `propose-ten-tasks`). On today's data this rule flags exactly outcome-log and nothing else.
3. Leave fuzzy (title-similarity) matching for later. No evidence yet of near-duplicates with different slugs.
