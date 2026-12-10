# Slots and worktrees

Run up to N worker agents concurrently (e.g. 4), each in its own git worktree on its own branch. Track running slots in a state file so the loop knows which slots are busy across iterations. Finished work is marked as waiting to merge.

## Progress

- Done: `slots.ts` (state in `.slots/state.json`, `claimSlot` creates `worktrees/slot-<n>` on branch `slot/<n>/<task>`, `markWaitingMerge`, `releaseSlot`), with `slots.test.ts`. Not yet used by ralph.ts.

- Done: ralph.ts worker step uses slots. Each iteration reaps running slots whose pid is dead (commit + verification gate in the worktree; on failure errors go into the task file on the slot branch and `.verify-failed`), marks them waiting-merge, then starts `setsid claude -p` in free slots for queued tasks not already in a slot (output in logs/slots/slot-<n>.log). logs/status.json now holds the slot list.

## Next step

- Check the dashboard (dashboard/server.ts) still copes with the new logs/status.json shape (`{ slots, at }`) and show slots there.
- Known gap: when the queue is empty, ralph sleeps before reaching the reap step, so finished slots aren't reaped until a task is queued. Move the reap above the empty-queue check.
- Then move this task to done/. Merging is 060.
