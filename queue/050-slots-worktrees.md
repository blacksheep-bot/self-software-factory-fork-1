# Slots and worktrees

Run up to N worker agents concurrently (e.g. 4), each in its own git worktree on its own branch. Track running slots in a state file so the loop knows which slots are busy across iterations. Finished work is marked as waiting to merge.

## Progress

- Done: `slots.ts` (state in `.slots/state.json`, `claimSlot` creates `worktrees/slot-<n>` on branch `slot/<n>/<task>`, `markWaitingMerge`, `releaseSlot`), with `slots.test.ts`. Not yet used by ralph.ts.

## Next step

- In ralph.ts, replace the single blocking worker run: for each free slot, `claimSlot` the next queued task not already in a slot, spawn `claude -p` detached with cwd = the worktree (record pid), and when it exits run the verification gate in the worktree, commit, and `markWaitingMerge`. Each iteration also checks recorded pids; dead running slots become waiting-merge. Merging is 060.
