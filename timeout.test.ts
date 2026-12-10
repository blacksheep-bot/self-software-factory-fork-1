import { test, expect } from "bun:test";
import { killIfOverdue, readState, releaseSlot, taskInFlight, writeState } from "./slots";

test("hung worker is killed and its task leaves the slot (back to queue)", async () => {
  const file = `/tmp/slots-timeout-${Date.now()}.json`;
  await writeState({ slots: [] }, file);
  const proc = Bun.spawn(["sleep", "1000"]);
  const s = { id: 1, task: "queue/x.md", branch: "b", worktree: "/tmp", status: "running" as const, pid: proc.pid, started: new Date(0).toISOString() };
  await writeState({ slots: [s] }, file);
  expect(killIfOverdue(s, 1000, Date.now())).toBe(true);
  await proc.exited;
  expect(proc.signalCode).toBe("SIGKILL");
  await releaseSlot(1, file);
  expect(taskInFlight(await readState(file), "queue/x.md")).toBe(false);
});

test("worker within timeout is left alone", () => {
  const proc = Bun.spawn(["sleep", "1000"]);
  const s = { id: 1, task: "t", branch: "b", worktree: "/tmp", status: "running" as const, pid: proc.pid, started: new Date().toISOString() };
  expect(killIfOverdue(s, 60_000)).toBe(false);
  expect(killIfOverdue(s, 0)).toBe(false);
  proc.kill();
});
