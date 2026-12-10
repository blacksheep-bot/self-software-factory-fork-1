import { test, expect } from "bun:test";
import { makeLock } from "./lock";

test("lock serialises concurrent sections", async () => {
  const lock = makeLock();
  const events: string[] = [];
  let inside = 0, maxInside = 0;
  const job = (n: number, ms: number) => lock(async () => {
    inside++; maxInside = Math.max(maxInside, inside);
    events.push(`start ${n}`);
    await Bun.sleep(ms);
    events.push(`end ${n}`);
    inside--;
    if (n === 1) throw new Error("boom");
    return n;
  });
  const r = await Promise.allSettled([job(0, 20), job(1, 5), job(2, 1)]);
  expect(maxInside).toBe(1);
  expect(events).toEqual(["start 0", "end 0", "start 1", "end 1", "start 2", "end 2"]);
  expect(r.map((x) => x.status)).toEqual(["fulfilled", "rejected", "fulfilled"]);
});
