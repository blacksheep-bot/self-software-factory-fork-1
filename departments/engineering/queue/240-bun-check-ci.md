# Type check gate

Run bun check before merging a slot branch in ralph.ts; failing check requeues the work with the errors.

Done when: a branch with a type error is not merged and its task is requeued with the check output.
