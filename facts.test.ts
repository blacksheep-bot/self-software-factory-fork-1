import { test, expect } from "bun:test";
import { factsSection } from "./facts";
test("factsSection includes FACTS.md content, >=7 lines", async () => {
  const s = await factsSection();
  expect(s).toContain("logs/ is gitignored");
  expect((await Bun.file("docs/FACTS.md").text()).trim().split("\n").length).toBeGreaterThanOrEqual(7);
});
test("missing file -> empty", async () => expect(await factsSection("nope.md")).toBe(""));
