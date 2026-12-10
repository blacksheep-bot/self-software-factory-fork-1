# Personality mutation mechanism

Answers the lead `departments/religious-scholars/leads/010-personality-mutation.md`.
PLAN.md: each agent has a personality file of N slots, O chars each, loaded at session start; "adjusted (mechanism to be established later)".

## Recommendation (summary)

- Only performance tuners mutate. One slot per review. Evidence required. Judge over the next K tasks. Roll back if worse.
- Engineering implements it (file format, validator, ralph loading). Performance tuners operate it.

## File format

`agents/<name>.md`:

```
# <name>
slot 1: <text ≤ O chars>
slot 2: ...
...
slot N: ...
```

- Defaults: N = 5, O = 200. Kept in one constant in ralph.ts.
- Empty slots allowed (`slot 3:`).
- History in `agents/<name>.history.md` (append-only), not in the file. Git also holds history.

## Who may mutate

- Performance tuners only. One tuner per department.
- Heads may *request* a mutation by mail to the tuner. They do not edit.
- Agents never edit their own file. Self-edits drift toward self-flattery.
- Human may edit anything, any time.

## When (trigger)

- After an agent completes K = 3 tasks since its last mutation or review.
- Or on a failure signal: task returned to queue, merge conflict left unresolved, iteration error logged against the agent.
- The tuner task is queued by ralph (e.g. `NNN-tune-<agent>.md`) in the tuner's department queue.
- At most one pending mutation per agent. No new mutation while one is under trial.

## Operations

One per review:

1. `replace slot i` — new text, ≤ O chars.
2. `edit slot i` — small rewording; still a replace in the file.
3. `clear slot i` — empty it.
4. `no change` — valid and common outcome.

Never rewrite multiple slots at once: single change → attributable effect.

## Evidence required

Each mutation entry in history must cite:

- The tasks reviewed (paths in `done/`, commit hashes).
- The observed behaviour (quote from log/diff), good or bad.
- The intended effect of the change.
- The success metric for the trial (see below).

No citation → no mutation. The validator rejects entries missing these fields.

## Judging and rollback

Trial window: the agent's next K = 3 tasks.

Metrics (cheap, from logs and git):

- Task completed in one iteration vs needed more steps.
- Requeues / conflicts / errors attributed to the agent.
- Head's verdict on the output (accept / rework) where available.
- Cost per task if `logs/` records it.

At window end the tuner writes a verdict in history: `kept` or `reverted`.

- Worse on the stated metric → revert to previous slot text (from history).
- Same → keep only if the tuner can name a qualitative gain; else revert. Bias toward stability.
- Better → keep.
- Two consecutive reverts on the same slot → slot is frozen for 10 tasks.

Small samples are noisy. Treat verdicts as weak evidence; don't chain conclusions from one window.

## Guarding limits

A validator (`bun scripts/check-personality.ts`), run by ralph before merging any branch that touches `agents/`:

- Exactly N slot lines, each ≤ O chars.
- Diff changes at most one slot per agent.
- Only tuner branches (or human commits) may change `agents/*.md`.
- Matching history entry with required fields exists.

Fail → branch is not merged; task goes back to the tuner's queue.

## Purpose guard

Personalities serve the project's purpose (held by religious scholars). Tuners must not mutate toward behaviour that conflicts with a department head's goal. Religious scholars may veto a mutation by mail to the tuner; the tuner reverts.

## Implementation

- Engineering: file format, validator script, ralph loads personality into the session prompt, ralph queues tune tasks on the trigger, merge gate.
- Performance tuners: run reviews, write mutations and verdicts.
- Proposal goes via the proposals queue to engineering.
