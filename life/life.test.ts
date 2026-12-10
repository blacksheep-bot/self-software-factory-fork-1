import { test, expect } from "bun:test";
import { fromRows, toRows, step, run, liveCount } from "./life";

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
