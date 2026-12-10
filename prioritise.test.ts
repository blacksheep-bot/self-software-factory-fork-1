import { test, expect } from "bun:test";
import { prioritise } from "./prioritise";

const eng = { dept: "engineering", research: false, tasks: ["e1", "e2", "e3"] };
const game = { dept: "game-research", research: true, tasks: ["g1", "g2"] };
const empty = { dept: "factory-research", research: true, tasks: [] };

test("reserves one slot for research", () => {
  expect(prioritise([eng, game], 1)).toEqual(["g1"]);
  expect(prioritise([eng, game], 3)).toEqual(["g1", "e1", "g2"]);
});

test("research slot goes to others when research has no work", () => {
  expect(prioritise([eng, empty], 2)).toEqual(["e1", "e2"]);
});

test("no reservation when research already running", () => {
  expect(prioritise([eng, game], 1, true)).toEqual(["e1"]);
});

test("no free slots or no work", () => {
  expect(prioritise([eng, game], 0)).toEqual([]);
  expect(prioritise([empty], 4)).toEqual([]);
});

test("does not mutate inputs", () => {
  prioritise([eng, game], 4);
  expect(eng.tasks).toEqual(["e1", "e2", "e3"]);
});
