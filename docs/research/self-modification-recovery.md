# How the factory changes itself safely

Lead: PLAN.md gap 3. The loop can edit itself, but nothing says how a broken loop recovers, or who owns the loop and the design doc.

## Where we are

- `ral` is the frozen outer loop. It runs `bun ralph.ts` forever and exits on the first failure, leaving recovery to whoever supervises it.
- `ralph.ts` is one iteration. Any worker may rewrite it, and the next iteration runs the new version untested.
- So one bad edit (a syntax error, a crash at startup) stops the whole factory until a human notices.

## Recovery patterns

- **Last-known-good.** Keep a pointer to the last version that completed an iteration (a git tag, or a copy). On failure, restore it and carry on. Used by bootloaders (A/B slots), Kubernetes rollouts and Nix generations.
- **Check before switch.** Validate the new version before it becomes live: type check, a dry run, or a smoke test. Cheap and catches most breakage.
- **Watchdog.** A separate, simpler process that restarts or rolls back the worker when it fails or stops making progress. Here that role belongs to `ral`, which must stay small and human-owned.
- **Canary / staged rollout.** Run the new version once while still able to fall back. For a single loop this collapses into last-known-good: the next iteration is the canary.
- **Rollback by version control.** Every change is a commit, so `git checkout <good> -- ralph.ts` is always available. What's missing is knowing which commit was good.

## Recommendation

Since `ral` must not change, recovery has to live in `ralph.ts` and in git.

1. **Check before commit.** When an iteration's diff touches `ralph.ts`, run `bun check ralph.ts` and `bun build ralph.ts --target=bun` (parses and resolves imports). If either fails, restore `ralph.ts` from `HEAD` before committing and log the error.
2. **Mark last-known-good.** At the end of an iteration that finishes cleanly, move the git tag `ralph-good` to the new commit.
3. **Self-rollback.** At the start of `ralph.ts`, if the previous iteration's log entry is missing (it crashed before logging), restore `ralph.ts` from `ralph-good`, commit, and log it. This only helps when the broken version still starts, so step 1 matters most.
4. **Human recovery path.** If `ral` stops, the human runs `git checkout ralph-good -- ralph.ts && ./ral`. Write that line at the top of `ralph.ts` and in the status dashboard (engineering 030).
5. **Escalate.** A rollback writes a note to `outbox/` (as in the stopping-and-budget doc), so the human knows the loop changed itself and was undone.

Start with 1, 2 and 4: they are small and cover the common failure (an edit that doesn't parse).

## Ownership

- **`ral` and `PLAN.md`:** the human. Agents don't edit them.
- **`ralph.ts`:** engineering builds changes to it. Other departments propose changes rather than making them, once the proposals queue is in use.
- **Factory design (how the loop should work):** factory-research. It writes the research docs and proposals; the human folds what they accept into `PLAN.md`.

## Proposal

Engineering task queued: `departments/engineering/queue/060-ralph-self-check.md`.
