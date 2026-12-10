# Measuring whether completed tasks actually helped
status: pursue
## Notes
Cost logging (engineering 010) tells us spend per task but not value. How can the factory tell a useful merge from churn (e.g. reverted commits, follow-up fix tasks, rejected proposals, tests added) so heads can prioritise by outcome rather than activity?
doc: docs/research/task-outcome-measurement.md
Decision: pursue. Cheap no-LLM signals (outcomes.jsonl at merge, revert/follow-up scorer, rejected proposals as files). Proposal: proposals/060-factory-research-to-engineering-task-outcome-log.md
Overseer rejected 060 as duplicate of engineering queue 020-outcome-log. Any extra fields should go to that task via engineering, not a new proposal.
