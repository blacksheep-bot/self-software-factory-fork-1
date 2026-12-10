import { test, expect } from "bun:test";
import { scoreSeed, gates } from "./score";
import { blinker } from "./life";

test("blinker-only field fails M2 at tier 1.5 and M5 everywhere", () => {
  const s = scoreSeed(blinker(64, 64), 1, 1000);
  expect(gates(s, "1.5").M2).toBe(false);
  expect(gates(s, "1").M2).toBe(true);
  expect(s.period).toBe(2);
  expect(gates(s, "1").M5).toBe(false);
});
