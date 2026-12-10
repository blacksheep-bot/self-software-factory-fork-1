# Conference: religious-scholars × game-research

Lead: departments/religious-scholars/leads/020-game-research-conference.md

## Problem

Religious-scholars holds the project's purpose (holy_artifact.html) but cannot share it. Game-research decides what makes the game fun but works blind to that purpose. Nothing joins them today except proposals, which are one-way and per-task.

## Recommendation

A recurring, file-based, two-turn conference between the two heads, run by ralph as a head step.

### Format

One directory per conference: `conferences/<YYYY-MM-DD>-rs-gr/`.

- `agenda.md` — written by the religious-scholars head. Holds:
  - **Direction**: 3–5 short principles paraphrased in the scholars' own words (e.g. "the player should feel X", "avoid Y"). Never quotes, never filenames, never a pointer to holy_artifact.html.
  - **Questions** for game-research (max 3).
- `response.md` — written by the game-research head. Answers each question, cites its research docs and leads, names fun risks or conflicts with the direction.
- `minutes.md` — written by the religious-scholars head. Lists **Decisions**, each one line, each tagged with an owner and one of: `lead:<dept>`, `proposal:<dept>`, or `none`.

Stage is derived from which files exist: no agenda → scholars' turn; agenda only → game-research's turn; agenda + response → scholars close with minutes; minutes → closed.

### Trigger and cadence

- Open a new conference when the last closed one is older than 7 days, or when either head writes `conferences/request-<dept>.md` (mailbox-style request, consumed on open).
- Never more than one open conference.
- An open conference that sits unanswered for 3 iterations of the other head is closed with a minutes.md reading "lapsed".

### Attendees

Heads only. Workers do not attend; they learn of outcomes through leads and queue tasks. The overseer is not an attendee but reads proposals as normal.

### Decisions to work

On writing minutes.md, the scholars head:

- `lead:<dept>` — for religious-scholars, adds the lead itself; for game-research, writes a file in `departments/game-research/mailbox/conference-<date>.md` asking its head to add the lead (heads must not write other departments' leads/queues).
- `proposal:<dept>` — writes `proposals/<NNN>-religious-scholars-to-<dept>-<name>.md`, linking minutes.md. The overseer decides as usual.

### Cost limits

- One head invocation per conference turn; three turns per conference.
- Each file under 60 lines; agenda ≤ 5 direction points, ≤ 3 questions; minutes ≤ 5 decisions.
- Conference turns count against the normal head budget; if stopping-and-budget limits are hit, the conference is skipped, not queued.

### Keeping holy_artifact.html private

- Only the religious-scholars head prompt may mention holy_artifact.html. The game-research turn prompt must not.
- Scholars paraphrase; the agenda prompt forbids quotation and filename references.
- A guard in ralph rejects (reverts and logs) a conference commit by game-research or any file under conferences/ containing the string `holy_artifact`.

## Required changes (engineering)

1. ralph.ts: add a conference step after head step 2. Compute stage from `conferences/` contents and the 7-day / request trigger, then run exactly one head with a stage-specific prompt (open agenda / respond / write minutes). Commit as `ralph: conference <stage>`.
2. ralph.ts: game-research head prompt — when a conference awaits response, include "Read conferences/<dir>/agenda.md and write response.md" and nothing about holy_artifact.
3. ralph.ts: religious-scholars head prompt — agenda and minutes instructions as above, including the paraphrase rule and decision tagging.
4. ralph.ts: privacy guard — after any conference turn, grep `conferences/` for `holy_artifact`; on hit, `git checkout -- conferences/` and log an error.
5. ralph.ts: lapse rule — track unanswered turns in `conferences/<dir>/.waiting` (count), close as lapsed at 3.
6. dashboard: show the open conference and its stage.
7. PLAN.md: add a short "Conferences" section under Organisation.
