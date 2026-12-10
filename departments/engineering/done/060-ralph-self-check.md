# Make ralph.ts self-modification safe

From docs/research/self-modification-recovery.md (factory-research 030). Do steps 1, 2 and 4:

1. Before committing an iteration whose changes touch `ralph.ts`, run `bun check ralph.ts` and `bun build ralph.ts --target=bun --outdir=/tmp/ralph-check`. If either fails, `git checkout HEAD -- ralph.ts` and add the error to the iteration log.
2. After an iteration that finishes with no errors, move the git tag `ralph-good` to HEAD (`git tag -f ralph-good`).
3. Add a comment at the top of `ralph.ts`: if `ral` stops, run `git checkout ralph-good -- ralph.ts && ./ral`.

## Merge conflict (2026-12-10T04:40:03.702Z)

Branch `slot/3/060-ralph-self-check` conflicts with main. Resume it: `git merge main` in that branch, resolve the conflicts, then finish the task.

## Merge conflict (2026-12-10T04:41:07.966Z)

Branch `slot/2/060-ralph-self-check` conflicts with main. Resume it: `git merge main` in that branch, resolve the conflicts, then finish the task.
