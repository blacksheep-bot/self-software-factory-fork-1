import { test, expect } from "bun:test";
import { dominates, paretoFront } from "./pareto";

test("dominance", () => {
  expect(dominates({ a: 2, b: 2 }, { a: 1, b: 2 })).toBe(true);
  expect(dominates({ a: 1, b: 2 }, { a: 2, b: 2 })).toBe(false);
  expect(dominates({ a: 2, b: 1 }, { a: 1, b: 2 })).toBe(false);
  expect(dominates({ a: 1 }, { a: 1 })).toBe(false);
  expect(dominates({ a: 1, b: 0 }, { a: 1 })).toBe(true);
});

test("front keeps trade-offs, drops dominated", () => {
  const f = paretoFront([
    { id: "x", metrics: { a: 3, b: 1 } },
    { id: "y", metrics: { a: 1, b: 3 } },
    { id: "z", metrics: { a: 1, b: 1 } },
    { id: "w", metrics: { a: 2, b: 2 } },
  ]);
  expect(f.map((c) => c.id)).toEqual(["x", "y", "w"]);
});

test("ties all kept", () => {
  const f = paretoFront([
    { id: "p", metrics: { a: 2, b: 2 } },
    { id: "q", metrics: { a: 2, b: 2 } },
    { id: "r", metrics: { a: 1, b: 1 } },
  ]);
  expect(f.map((c) => c.id)).toEqual(["p", "q"]);
  expect(paretoFront([])).toEqual([]);
});
