import { test, expect } from "bun:test";
import { pickSeeds, extinct } from "./gallery";

const fake = (seed: number) => ({ seed, fish: [5, 5], sharks: [3, seed % 2 ? 0 : 2] });

test("extinct-seed filter drops seeds where a species died", () => {
  let s = 0;
  const got = pickSeeds(() => s++, 9, 0, 0, 20, fake);
  expect(got).toHaveLength(9);
  expect(got.every(t => !extinct(t))).toBe(true);
});

test("gives up filtering after maxRetries", () => {
  let s = 1;
  const got = pickSeeds(() => (s += 2), 3, 0, 0, 2, fake);
  expect(got).toHaveLength(3);
  expect(got.filter(extinct)).toHaveLength(3);
});

test("real Wa-Tor seeds: 9 live thumbnails", () => {
  let s = 1;
  const got = pickSeeds(() => s++, 9, 300, 60);
  expect(got.filter(extinct)).toHaveLength(0);
}, 30000);
