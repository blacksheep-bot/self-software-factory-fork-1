import { test, expect } from "bun:test";
import { fromRows, rng } from "./life";
import { stepHues, circularMean, DRIFT_DEG, FOUNDERS, seedHues } from "./lineage";

const angDist = (a: number, b: number) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };

test("circular mean wraps", () => {
  expect(angDist(circularMean([350, 10]), 0)).toBeLessThan(1e-6);
});

test("newborn inherits parents' hue with bounded drift", () => {
  // blinker: horizontal -> vertical, two newborns
  const g = fromRows([".....", ".....", ".###.", ".....", "....."]);
  for (let s = 0; s < 50; s++) {
    const hues = new Float32Array(25).fill(0);
    for (let i = 0; i < 25; i++) if (g.cells[i]) hues[i] = 355;
    const r = stepHues(g, hues, rng(s));
    expect(r.hues[12]).toBe(355); // survivor keeps hue
    for (const i of [7, 17]) {
      expect(r.g.cells[i]).toBe(1);
      expect(angDist(r.hues[i]!, 355)).toBeLessThanOrEqual(DRIFT_DEG + 1e-4);
    }
  }
});

test("founders evenly spaced", () => {
  const g = fromRows(["####", "####"]);
  for (const h of seedHues(g, rng(1))) expect(h % (360 / FOUNDERS)).toBe(0);
});
