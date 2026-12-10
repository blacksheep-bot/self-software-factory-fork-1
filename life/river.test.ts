import { test, expect } from "bun:test";
import { seedWorld, step, counts, riverFords, WALL, FISH, SHARK } from "./wator";

test("river-fords: seeded fords, both species survive 2000 ticks, crossings at fords", () => {
  // Seeds 1,3,4: some seeds (e.g. 2 here; 1,4 without river) crash ~tick 50 regardless of terrain.
  for (const seed of [1, 3, 4]) {
    const wd = seedWorld(120, 120, seed), ys = riverFords(wd, seed);
    expect(riverFords(seedWorld(120, 120, seed), seed)).toEqual(ys);
    const x0 = 58, fordCells: number[] = [];
    for (const y0 of ys) for (let y = y0; y < y0 + 6; y++) for (let x = x0; x < x0 + 4; x++) fordCells.push(y * 120 + x);
    const walls = wd.kind.filter((k) => k === WALL).length;
    let fordVisits = 0;
    for (let t = 0; t < 2000; t++) {
      step(wd);
      for (const i of fordCells) if (wd.kind[i] === FISH || wd.kind[i] === SHARK) fordVisits++;
    }
    const c = counts(wd);
    expect(c.fish).toBeGreaterThan(0);
    expect(c.sharks).toBeGreaterThan(0);
    expect(wd.kind.filter((k) => k === WALL).length).toBe(walls);
    expect(fordVisits).toBeGreaterThan(100);
  }
}, 120000);
