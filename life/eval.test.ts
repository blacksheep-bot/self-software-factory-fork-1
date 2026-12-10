import { test, expect } from "bun:test";
import { evaluate } from "./eval";
import { emptyGrid, type Grid } from "./life";

test("extinct ruleset rejected at gate, long sim never runs", () => {
  let calls = 0;
  const dies = { name: "dies", step: (g: Grid) => (calls++, emptyGrid(g.w, g.h)) };
  const r = evaluate(dies, { gateSteps: 20, fullSteps: 100000 });
  expect(r.pass).toBe(false);
  expect(r.stage).toBe("gate");
  expect(calls).toBe(1);
});

test("surviving ruleset reaches full run", () => {
  let calls = 0;
  const r = evaluate({ name: "still", step: (g) => (calls++, g) }, { size: 16, gateSteps: 5, fullSteps: 30 });
  expect(r.stage).toBe("full");
  expect(calls).toBe(30);
});
