import { test, expect } from "bun:test";
import { Lineages, nameFor, EXTINCT_AFTER } from "./lineage";

test("names are stable syllable names", () => {
  expect(nameFor(42)).toBe(nameFor(42));
  expect(nameFor(42)).toMatch(/^[A-Z][a-z]{5}$/);
});

test("extinction fires once after 20 ticks at zero", () => {
  const L = new Lineages();
  L.step(new Map([[1, 5], [2, 3]]));
  let lines: string[] = [];
  for (let i = 0; i < EXTINCT_AFTER - 1; i++) lines.push(...L.step(new Map([[1, 5]])));
  expect(lines).toEqual([]);
  lines = L.step(new Map([[1, 5]]));
  expect(lines.length).toBe(1);
  expect(lines[0]).toContain(nameFor(2));
  expect(L.step(new Map([[1, 5]]))).toEqual([]);
});

test("a blip back to life resets the counter", () => {
  const L = new Lineages();
  L.step(new Map([[2, 3]]));
  for (let i = 0; i < 15; i++) L.step(new Map());
  L.step(new Map([[2, 1]]));
  const lines: string[] = [];
  for (let i = 0; i < 15; i++) lines.push(...L.step(new Map()));
  expect(lines).toEqual([]);
});

test("top 3 by cell count with age", () => {
  const L = new Lineages();
  L.step(new Map([[1, 1], [2, 9], [3, 5], [4, 7]]));
  L.step(new Map([[1, 1], [2, 9], [3, 5], [4, 7]]));
  expect(L.top().map(t => t.cells)).toEqual([9, 7, 5]);
  expect(L.top()[0]!.age).toBe(1);
});
