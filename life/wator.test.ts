import { test, expect } from "bun:test";
import { run, analyse, seedWorld, step, counts } from "./wator";

test("wator conserves nothing weird on a tiny grid", () => {
  const wd = seedWorld(20, 20, 7);
  for (let i = 0; i < 50; i++) step(wd);
  const c = counts(wd);
  expect(c.fish + c.sharks).toBeLessThanOrEqual(400);
});

test("seeded 5000-step run: both species survive and populations oscillate", () => {
  const { fish, sharks } = run(1, 5000);
  expect(fish.at(-1)!).toBeGreaterThan(0);
  expect(sharks.at(-1)!).toBeGreaterThan(0);
  const a = analyse(fish, sharks);
  expect(a.matched).toBeGreaterThanOrEqual(3); // shark peaks with ≥30% crash, fish peak ≤80 ticks before
}, 60_000);
