import { test, expect } from "bun:test";
import { Ring, yRange, points } from "./sparkline";

test("ring buffer keeps last cap values", () => {
  const r = new Ring(3);
  for (const v of [1, 2, 3, 4, 5]) r.push(v);
  expect(r.values()).toEqual([3, 4, 5]);
});

test("yRange enforces 10% minimum span", () => {
  expect(yRange([100, 100])).toEqual([95, 105]);
  expect(yRange([10, 50])).toEqual([10, 50]);
});

test("points map into box", () => {
  const p = points([0, 10], 100, 20, 2);
  expect(p).toEqual([[0, 20], [100, 0]]);
});
