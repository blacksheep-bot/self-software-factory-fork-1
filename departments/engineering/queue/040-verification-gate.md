# Add a verification gate to ralph.ts

Proposed by factory-research. See docs/research/verification-before-merge.md, "Recommendation".

After the agent runs: run `bun check` (plus `bun test` if tests exist, plus `bun build ralph.ts --target=bun` if ralph.ts changed). On pass, commit and push. On fail, don't push to main: save the work on a `failed/<task>` branch, reset main, and add the error output to the task file.
