import { test, expect } from "bun:test";
import { idleRatio } from "./idle";

test("idle ratio counts started: none over recent passes", () => {
  const log = "- Tasks: started: none; x\n- Tasks: started: eng/010; x\n- Tasks: started: none; x\n- Tasks: started: a, b; x";
  expect(idleRatio(log)).toBe(0.5);
  expect(idleRatio(log, 2)).toBe(0.5);
  expect(idleRatio(log, 1)).toBe(0);
  expect(idleRatio("nothing")).toBeNull();
});
