# Kill hung worker iterations

Add a configurable timeout (tuning.json) to worker runs in ralph.ts; on timeout requeue with a reason.

Done when: a test with a fake worker that never exits shows it is killed and the task returns to queue.
