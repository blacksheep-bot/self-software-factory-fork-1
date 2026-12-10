import { test, expect } from "bun:test";
import { step, kernel, growth, run, type Field } from "./lenia";

const p = { R: 2, mu: 0.15, sigma: 0.015, dt: 0.1 };
const field = (w: number, h: number, fill: (i: number) => number): Field =>
  ({ w, h, cells: Float32Array.from({ length: w * h }, (_, i) => fill(i)) });

test("kernel sums to 1 and excludes centre", () => {
  const k = kernel(3);
  expect(k.wt.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 5);
  for (let i = 0; i < k.wt.length; i++) expect(k.dx[i] || k.dy[i]).toBeTruthy();
});

test("one step: uniform field at U=μ grows by dt; empty field stays empty", () => {
  // Uniform 0.15 → U = 0.15 = μ → G = 1 → value 0.25.
  const a = step(field(8, 8, () => 0.15), p);
  for (const v of a.cells) expect(v).toBeCloseTo(0.25, 5);
  // Empty → U = 0 → G ≈ -1 → clamped at 0.
  for (const v of step(field(8, 8, () => 0), p).cells) expect(v).toBe(0);
});

test("one step: single cell matches hand-computed update", () => {
  const f = field(8, 8, i => (i === 0 ? 1 : 0));
  const k = kernel(2);
  const out = step(f, p);
  // Centre cell: U = 0 (kernel excludes centre) → 1 + 0.1·G(0).
  expect(out.cells[0]).toBeCloseTo(1 + 0.1 * growth(0, p), 5);
  // Neighbour (1,0) sees the lone cell at offset (-1,0).
  const i = [...k.dx].findIndex((dx, j) => dx === -1 && k.dy[j] === 0);
  const u = k.wt[i]!;
  expect(out.cells[1]).toBeCloseTo(Math.max(0, 0.1 * growth(u, p)), 5);
});

test("run is deterministic", () => {
  expect(run(3, 24, 24, 5).masses).toEqual(run(3, 24, 24, 5).masses);
});
