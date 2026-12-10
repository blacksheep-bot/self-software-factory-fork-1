import { test, expect } from "bun:test";
import { score, type Outcome } from "./outcomes";

const o: Outcome = { time: "", task: "t.md", branch: "b", sha: "abcdef1234", cost: 0, tests: "pass", tests_added: 1, files_changed: ["a.ts", "logs/x.jsonl"] };

test("clean outcome", () => {
  expect(score(o, [{ sha: "1", subject: "add b", files: ["b.ts"] }])).toMatchObject({ reverted: false, followup_fix: false });
});
test("revert detected", () => {
  expect(score(o, [{ sha: "1", subject: 'Revert "x" abcdef1', files: [] }]).reverted).toBe(true);
});
test("followup fix on touched file, not logs", () => {
  expect(score(o, [{ sha: "1", subject: "fix a", files: ["a.ts"] }]).followup_fix).toBe(true);
  expect(score(o, [{ sha: "1", subject: "fix log", files: ["logs/x.jsonl"] }]).followup_fix).toBe(false);
});
