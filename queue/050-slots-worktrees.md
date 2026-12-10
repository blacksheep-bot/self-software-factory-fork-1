# Slots and worktrees

Run up to N worker agents concurrently (e.g. 4), each in its own git worktree on its own branch. Track running slots in a state file so the loop knows which slots are busy across iterations. Finished work is marked as waiting to merge.
