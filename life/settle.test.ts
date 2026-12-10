import { test, expect } from "bun:test";
import { blinker, glider, step, type Grid } from "./life";
import { settleDetector } from "./settle";

const runs = (g: Grid, n: number) => {
  const d = settleDetector();
  let s = false;
  for (let i = 0; i < n; i++) { s = d(g); g = step(g); }
  return s;
};

test("blinker-only grid settles", () => expect(runs(blinker(32, 32), 60)).toBe(true));
test("glider on empty grid does not settle", () => {
  // 16x16: a glider shifts ~6 of 256 cells per 2 gens, well over 0.5%.
  expect(runs(glider(16, 16), 200)).toBe(false);
});
