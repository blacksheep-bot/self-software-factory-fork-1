# Run department heads in parallel

From: human (engineering mailbox, parallel-heads.md)

In ralph.ts, run department heads concurrently instead of one after another. The only serialised step should be the merge-to-main attempt (use a lock/queue around it). Update PLAN.md to match. Add a test for the merge serialisation.

Done when: heads run concurrently, merges to main are serialised, PLAN.md updated and bun test passes.
