import { test, expect } from "bun:test";
import { doneWhenWarning, hasDoneWhen } from "./donewhen";

test("detects Done when line", () => {
  expect(hasDoneWhen("# T\n\nDone when: tests pass.")).toBe(true);
  expect(doneWhenWarning("q/a.md", "# T\nDone when: x")).toBeNull();
});

test("warns when missing", () => {
  expect(hasDoneWhen("# T\nJust do it.")).toBe(false);
  expect(doneWhenWarning("q/a.md", "# T")).toContain("q/a.md");
});
