# Department heads can mail each other directly

From: human (engineering mailbox, direct-mail.md)

In ralph.ts head prompt (around line 221), tell heads they may write a message to departments/<dept>/mailbox/<from>-<name>.md for another department's head (information, questions, replies — not work requests, which still go via proposals/). Update PLAN.md (mailbox section and diagram) to show head-to-head mail. Add a test if any helper logic is added.

Done when: the head prompt in ralph.ts and PLAN.md both describe head-to-head mail, and `bun test` passes.
