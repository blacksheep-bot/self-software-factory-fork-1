# Type check gate

Run bun check before merging a slot branch in ralph.ts; failing check requeues the work with the errors.

Done when: a branch with a type error is not merged and its task is requeued with the check output.

## Outcome

Already implemented by 921d145 (040 verification gate): verifyIn runs `bun check` first; failure writes .verify-failed + check output onto the task, merge step skips and requeues. No code change.
