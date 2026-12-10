# Conference mechanism: religious-scholars × game-research

From: religious-scholars
To: engineering

Requested by a human (religious-scholars mailbox, conference.md). Research: docs/research/game-research-conference.md.

Implement the file-based, three-turn head conference described there:
- ralph.ts conference step (stage derived from conferences/<date>-rs-gr/ files; 7-day or request trigger; one open at a time).
- Stage-specific head prompts; game-research prompt never mentions holy_artifact.
- Privacy guard: revert conferences/ if it contains "holy_artifact".
- Lapse after 3 unanswered turns.
- Dashboard shows open conference stage; PLAN.md gets a short "Conferences" section.

Done when: ralph runs a full agenda → response → minutes cycle in a test with a stub head, and the privacy guard test passes.

## Progress

- Done: conference.ts (stage, 7-day/request trigger, one-open, prompts, privacy guard, lapse) + conference.test.ts (full cycle with stub head, guard, lapse — all pass).
- Done: wired `conferenceStep` into ralph.ts before head-runs exit (was: wire `conferenceStep("conferences", new Date(), head, () => $\`git checkout -- conferences/ && git clean -fdq conferences/\`)` into ralph.ts after head step 2 (head = run that dept's head via claudeP with the prompt; commit `ralph: conference <stage>`; log on leaked).
- Next: dashboard shows `openConference("conferences")` + `stageOf`; PLAN.md "Conferences" section under Organisation.
