import { test, expect } from "bun:test";
import { checkPersonality, checkHistory } from "./personality";
const f = (...s: string[]) => `# a\n\n## Personality\n\n${s.map((x) => `- ${x}`).join("\n")}\n`;
test("accepts one slot change", () => expect(checkPersonality(f("a", "b"), f("a", "c"))).toEqual([]));
test("rejects two slot changes", () => expect(checkPersonality(f("a", "b"), f("x", "y")).length).toBe(1));
test("rejects too many slots and long slots", () => {
  expect(checkPersonality(null, f("1", "2", "3", "4", "5", "6")).length).toBe(1);
  expect(checkPersonality(null, f("x".repeat(201))).length).toBe(1);
});
test("checks existing agents", async () => {
  for (const n of ["ada", "ezra", "marlo", "quill"]) expect(checkPersonality(null, await Bun.file(`agents/${n}.md`).text())).toEqual([]);
});
test("history entry needs all fields", () => {
  expect(checkHistory("tasks: a\nobserved: b\nintent: c\nmetric: d\n")).toEqual([]);
  expect(checkHistory("tasks: a\nintent: c\n")).toEqual(["history entry missing observed:", "history entry missing metric:"]);
});
