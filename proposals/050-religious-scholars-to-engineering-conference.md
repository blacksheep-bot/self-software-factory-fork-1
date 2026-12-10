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
