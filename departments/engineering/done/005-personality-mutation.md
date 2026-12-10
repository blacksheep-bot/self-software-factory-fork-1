# Proposal: implement personality mutation mechanism

From: religious-scholars
To: engineering
Spec: docs/research/personality-mutation.md

Build: agents/<name>.md slot file (N=5, O=200), personality loaded into session prompt by ralph, tune-task trigger after K=3 tasks, validator script + merge gate (≤1 slot changed, limits, history entry).

## Progress

- Done: slot files (agents/<name>.md, "- " bullets under "## Personality"), ralph loads them (N=5, O=200 via tuning.json).
- Done: validator `bun personality.ts <base>` (personality.ts + test): slot count, slot length, ≤1 slot changed per agent.
- Done: merge gate — after merging, ralph runs `bun personality.ts HEAD~1` on main; failure undoes the merge and requeues with a note.
- Done: history entry check — slot change requires added lines in agents/<name>.history.md with tasks:/observed:/intent:/metric: fields.
- Done: tune trigger — reaped tasks log `agent`; after K=3 (tasklog.ts tuneDue) ralph queues departments/<dept>/queue/050-tune-<agent>.md (one pending max).
