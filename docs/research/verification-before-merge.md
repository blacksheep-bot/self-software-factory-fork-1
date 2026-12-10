# Verification before merge

Lead: PLAN.md gap 1. Nothing checks work before ralph.ts commits and pushes it.

## How autonomous agent workflows gate merges

- **Deterministic checks first.** Type check, tests and lint run as a script. They're cheap, reproducible and can't be argued with. CI-style gates (GitHub Actions required checks, merge queues) and agent harnesses like SWE-agent and OpenHands all treat "tests pass" as the baseline signal.
- **Agent self-check loop.** Coding agents (Claude Code, Aider, Devin) run the checks themselves and fix failures before handing work back. Aider's `--auto-test` / `--auto-lint` is the simplest form: run a command after each edit and feed the failures back.
- **Reviewer agent.** A second agent reads the diff with fresh context (no access to the author's reasoning) and approves or rejects it. This catches problems tests can't, like scope creep or going against the plan, but it's costly and can wave things through. Use it for risky changes, not every commit.
- **Protected files.** Changes to the loop itself, or to the files that control it, get stricter gates or a human in the loop.
- **Fail closed, with a way back.** If a gate fails, the work isn't merged. It goes back to the queue with the failure output, so the next agent can fix it.

## Recommendation: a minimal gate for ralph.ts

Today the agent works directly on main, so the "merge" is ralph's commit and push. Gate that step:

1. After `claude -p` returns, run `bun check` (and `bun test` if any `*.test.ts` files exist).
2. If ralph.ts changed, also run `bun build ralph.ts --target=bun` so a syntax error can't brick the next iteration.
3. Pass: commit and push as now.
4. Fail: don't push. Commit to a branch `failed/<task>` (or `git stash`), reset main, and add the failure output to the task file so the next iteration retries with the errors in hand.

Later, once worktrees and slots exist, move the gate to the merge step (PLAN step 2), and add a reviewer agent for diffs that touch ralph.ts or PLAN.md.

## Proposal

Engineering task queued: `departments/engineering/queue/040-verification-gate.md`.
