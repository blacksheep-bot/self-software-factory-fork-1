import { test, expect } from "bun:test";
import { noveltyScores, dramaCamera } from "./camera";
import { emptyGrid, step, type Grid } from "./life";

const put = (g: Grid, rows: string[], ox: number, oy: number) => {
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === "#") g.cells[(oy + y) * g.w + ox + x] = 1; }));
  return g;
};

test("blinker field scores ~0", () => {
  let g = emptyGrid(64, 64);
  for (let i = 0; i < 4; i++) put(g, ["###"], 4 + i * 16, 8);
  const a = g, b = step(a), c = step(b);
  expect(noveltyScores(c, a).reduce((x, y) => x + y, 0)).toBe(0);
});

test("glider scores > 0", () => {
  const a = put(emptyGrid(32, 32), [".#.", "..#", "###"], 2, 2);
  const c = step(step(a));
  expect(noveltyScores(c, a).reduce((x, y) => x + y, 0)).toBeGreaterThan(0);
});

test("camera ignores blinker and follows glider", () => {
  // 64x64: blinker in tile (3,0) i.e. index 3, glider in tile 0 heading down-right
  let g = put(emptyGrid(64, 64), ["###"], 54, 8);
  put(g, [".#.", "..#", "###"], 2, 2);
  const cam = dramaCamera({ alpha: 0.05, hyst: 1.5, dwell: 150 });
  let focus = -1;
  for (let t = 0; t < 40; t++) { focus = cam.update(g); g = step(g); }
  expect(focus).toBe(0);
  expect(cam.ema[3]).toBe(0);
});
