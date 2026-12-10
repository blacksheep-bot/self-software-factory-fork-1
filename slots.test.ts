import { test, expect } from "bun:test";
import { freeSlotId, branchFor, taskInFlight, type SlotState } from "./slots.ts";

test("freeSlotId picks lowest unused id", () => {
  const s = { slots: [{ id: 0 }, { id: 2 }] } as unknown as SlotState;
  expect(freeSlotId(s, 4)).toBe(1);
  expect(freeSlotId({ slots: [0, 1, 2, 3].map((id) => ({ id })) } as unknown as SlotState, 4)).toBeNull();
});

test("branchFor names branch from task file", () => {
  expect(branchFor(1, "departments/engineering/queue/010-life sim.md")).toBe("slot/1/010-life-sim");
});

test("taskInFlight blocks a task held by a running or waiting slot", () => {
  const state: SlotState = { slots: [
    { id: 1, task: "q/a.md", branch: "b1", worktree: "w1", status: "running", started: "" },
    { id: 2, task: "q/b.md", branch: "b2", worktree: "w2", status: "waiting-merge", started: "" },
  ] } as SlotState;
  expect(taskInFlight(state, "q/a.md")).toBe(true);
  expect(taskInFlight(state, "q/b.md")).toBe(true);
  expect(taskInFlight(state, "q/c.md")).toBe(false);
});
