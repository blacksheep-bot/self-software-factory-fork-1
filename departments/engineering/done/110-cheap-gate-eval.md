# Gate expensive evals behind cheap sanity checks

Before a long simulation, run short checks (non-extinction, nature recovers at a sane rate). Fail fast; only survivors reach the full run.

Done when: the eval pipeline rejects a ruleset that goes extinct within the short check without running the long simulation, proven by a test.
