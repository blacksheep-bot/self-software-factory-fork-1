import { test, expect } from "bun:test";
import { freeSlotId, branchFor, type SlotState } from "./slots.ts";

test("freeSlotId picks lowest unused id", () => {
  const s = { slots: [{ id: 0 }, { id: 2 }] } as unknown as SlotState;
  expect(freeSlotId(s, 4)).toBe(1);
  expect(freeSlotId({ slots: [0, 1, 2, 3].map((id) => ({ id })) } as unknown as SlotState, 4)).toBeNull();
});

test("branchFor names branch from task file", () => {
  expect(branchFor(1, "departments/engineering/queue/010-life sim.md")).toBe("slot/1/010-life-sim");
});
