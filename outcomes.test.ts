import { test, expect } from "bun:test";
import { score, testsAdded, type Outcome } from "./outcomes";

const o: Outcome = { time: "", task: "q/010-x.md", branch: "slot/1/010-x", merge: "abcdef1234", cost: 1, tests: "pass", tests_added: 1, files_changed: ["a.ts"] };

test("testsAdded counts new test files", () => {
  expect(testsAdded("A\tfoo.test.ts\nM\tbar.test.ts\nA\tbaz.ts\nA\tq.test.ts")).toBe(2);
});
test("score: clean", () => {
  expect(score(o, [{ sha: "1", subject: "other", files: ["a.ts"] }])).toMatchObject({ reverted: false, followup_fix: false });
});
test("score: revert and followup fix", () => {
  const r = score(o, [{ sha: "1", subject: "fix a crash", files: ["a.ts"] }, { sha: "2", subject: 'Revert "merge abcdef1"', files: [] }]);
  expect(r).toMatchObject({ reverted: true, followup_fix: true });
});
test("score: fix on other files is not followup", () => {
  expect(score(o, [{ sha: "1", subject: "fix b", files: ["b.ts"] }]).followup_fix).toBe(false);
});

import { requeueEntry, requeueCommit } from "./outcomes";
test("requeue lines carry a reason", () => {
  expect(requeueEntry("slot/1/x", "conflict")).toBe("slot/1/x (requeued; reason: conflict)");
  expect(requeueCommit("q/x.md", "slot/1/x", "verification failed")).toContain("reason: verification failed");
});
