import { test, expect } from "bun:test";
import { fromRows, toRows, step, run, liveCount, glider, blinker, seedPattern, PATTERNS } from "./life";

test("blinker oscillates with period 2", () => {
  const a = fromRows([".....", "..#..", "..#..", "..#..", "....."]);
  const b = step(a);
  expect(toRows(b)).toEqual([".....", ".....", ".###.", ".....", "....."]);
  expect(toRows(step(b))).toEqual(toRows(a));
});

test("block is still life", () => {
  const a = fromRows(["....", ".##.", ".##.", "...."]);
  expect(toRows(step(a))).toEqual(toRows(a));
});

test("glider translates (1,1) every 4 steps", () => {
  const a = fromRows([".#....", "..#...", "###...", "......", "......", "......"]);
  let g = a;
  for (let i = 0; i < 4; i++) g = step(g);
  expect(toRows(g)).toEqual(["......", "..#...", "...#..", ".###..", "......", "......"]);
  expect(liveCount(g)).toBe(5);
});

test("run is deterministic and snapshots requested steps", () => {
  const r1 = run(42, 32, 32, 120, [100]);
  const r2 = run(42, 32, 32, 120, [100]);
  expect(r1.counts).toEqual(r2.counts);
  expect(r1.counts.length).toBe(121);
  expect(Object.keys(r1.snapshots)).toEqual(["100"]);
});
test("glider moves one cell diagonally after 4 gens", () => {
  let g = glider(10, 10);
  const start = Array.from(g.cells);
  for (let i = 0; i < 4; i++) g = step(g);
  const shifted = new Array(100).fill(0);
  start.forEach((v, i) => { if (v) { const x = i % 10, y = (i / 10) | 0; shifted[((y + 1) % 10) * 10 + (x + 1) % 10] = 1; } });
  expect(Array.from(g.cells)).toEqual(shifted);
});
test("blinker period 2, soup non-empty, every dropdown option loads", () => {
  const b = blinker(8, 8);
  expect(Array.from(step(step(b)).cells)).toEqual(Array.from(b.cells));
  for (const k of Object.keys(PATTERNS) as (keyof typeof PATTERNS)[]) expect(liveCount(seedPattern(k, 12, 12))).toBeGreaterThan(0);
});

// Edges wrap (torus). Blinker straddling each edge must oscillate intact.
const edgeCases: [string, string[], string[]][] = [
  ["left",   [".....", ".....", "##..#", ".....", "....."], [".....", "#....", "#....", "#....", "....."]],
  ["right",  [".....", ".....", "#..##", ".....", "....."], [".....", "....#", "....#", "....#", "....."]],
  ["top",    ["..#..", "..#..", ".....", ".....", "..#.."], [".###.", ".....", ".....", ".....", "....."]],
  ["bottom", ["..#..", ".....", ".....", "..#..", "..#.."], [".....", ".....", ".....", ".....", ".###."]],
];
for (const [edge, a, b] of edgeCases) {
  test(`blinker wraps across ${edge} edge`, () => {
    const g = fromRows(a);
    expect(toRows(step(g))).toEqual(b);
    expect(toRows(step(step(g)))).toEqual(a);
  });
}
