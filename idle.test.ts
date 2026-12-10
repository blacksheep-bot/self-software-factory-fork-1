import { test, expect } from "bun:test";
import { idleRatio } from "./idle";

test("idle ratio counts started: none over recent passes", () => {
  const log = "- Tasks: started: none; x\n- Tasks: started: eng/010; x\n- Tasks: started: none; x\n- Tasks: started: a, b; x";
  expect(idleRatio(log)).toBe(0.5);
  expect(idleRatio(log, 2)).toBe(0.5);
  expect(idleRatio(log, 1)).toBe(0);
  expect(idleRatio("nothing")).toBeNull();
});

import { headToWake } from "./idle";
test("headToWake: only above 40%, picks stalest empty queue", () => {
  const ds = [{ name: "a", queued: 0, lastRun: 200 }, { name: "b", queued: 0, lastRun: 100 }, { name: "c", queued: 3, lastRun: 0 }];
  expect(headToWake(0.4, ds)).toBe(null);
  expect(headToWake(null, ds)).toBe(null);
  expect(headToWake(0.5, ds)).toBe("b");
  expect(headToWake(0.5, [{ name: "x", queued: 0, lastRun: null }, ...ds])).toBe("x");
  expect(headToWake(0.9, [ds[2]!])).toBe(null);
});
