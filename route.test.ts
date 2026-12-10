import { test, expect } from "bun:test";
import { pickDept, pendingMail } from "./route";

const depts = ["engineering", "factory-research", "game-research", "religious-scholars"];

test("exact and decorated replies", () => {
  expect(pickDept("engineering", depts)).toBe("engineering");
  expect(pickDept(" `Game-Research`.\n", depts)).toBe("game-research");
});

test("unknown reply falls back", () => {
  expect(pickDept("marketing", depts)).toBe("factory-research");
});

test("pendingMail skips read/ and dotfiles", () => {
  expect(pendingMail(["read", ".gitkeep", "a.md"])).toEqual(["a.md"]);
});
