import { test, expect } from "bun:test";
import { intervalMs } from "./speed";

test("interval mapping", () => {
  expect(intervalMs(1)).toBe(1000);
  expect(intervalMs(10)).toBe(100);
  expect(intervalMs(30)).toBe(33);
  expect(intervalMs(0)).toBe(1000);
  expect(intervalMs(99)).toBe(33);
  expect(intervalMs(NaN)).toBe(100);
});
