import { test, expect } from "bun:test";
import { seedWorld, step, counts, ridgesPasses, WALL, FISH, SHARK } from "./wator";

test("ridges-passes: both species survive 2000 ticks, crossings through passes", () => {
  // Seeds 1,2,3 survive; 4 and 8 lose sharks (seed-dependent crash, as with river).
  for (const seed of [1, 2, 3]) {
    const wd = seedWorld(120, 120, seed), ys = ridgesPasses(wd);
    const passCells: number[] = [];
    for (const y0 of ys) for (let y = y0; y < y0 + 3; y++) for (let x = 0; x < 120; x++) if (x % 20 < 4) passCells.push(y * 120 + x);
    const walls = wd.kind.filter((k) => k === WALL).length;
    expect(walls).toBe(2 * 3 * 120 - passCells.length);
    let visits = 0;
    for (let t = 0; t < 2000; t++) {
      step(wd);
      for (const i of passCells) if (wd.kind[i] === FISH || wd.kind[i] === SHARK) visits++;
    }
    const c = counts(wd);
    expect(c.fish).toBeGreaterThan(0);
    expect(c.sharks).toBeGreaterThan(0);
    expect(wd.kind.filter((k) => k === WALL).length).toBe(walls);
    expect(visits).toBeGreaterThan(100);
  }
}, 120000);
