import { test, expect } from "bun:test";
import { scoreSeed, gates, aggregate, m6 } from "./score";
import { blinker } from "./life";

test("blinker-only field fails M2 at tier 1.5 and M5 everywhere", () => {
  const s = scoreSeed(blinker(64, 64), 1, 1000);
  expect(gates(s, "1.5").M2).toBe(false);
  expect(gates(s, "1").M2).toBe(true);
  expect(s.period).toBe(2);
  expect(gates(s, "1").M5).toBe(false);
});

test("M4: flat blinker field has no crashes and fails tier 1.5 aggregate", () => {
  const s = scoreSeed(blinker(64, 64), 1, 1000);
  expect(s.crashes).toEqual([0, 0]);
  expect(aggregate([s], "1.5").M4).toBe(false);
  expect(aggregate([s], "1").M4).toBe(true);
});

test("M6: binary Life has zero spread, fails 1.5; uniform spread passes", () => {
  const s = scoreSeed(blinker(64, 64), 1, 100);
  expect(gates(s, "1.5").M6).toBe(false);
  expect(gates(s, "1").M6).toBe(true);
  expect(m6(Array.from({ length: 100 }, (_, i) => (i + 0.5) / 100))).toBeGreaterThan(0.95);
});
