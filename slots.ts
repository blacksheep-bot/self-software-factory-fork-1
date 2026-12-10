// Slots: up to MAX_SLOTS worker agents run concurrently, each in its own git
// worktree (worktrees/slot-<n>) on its own branch (slot/<n>/<task>). State
// lives in .slots/state.json so each ralph iteration knows which slots are
// busy. A slot's status is "running" while its agent works and
// "waiting-merge" once it has finished; the merge step frees it.
import { $ } from "bun";

export const MAX_SLOTS = 10;
export const STATE_FILE = ".slots/state.json";

export type SlotStatus = "running" | "waiting-merge";
export interface Slot {
  id: number;
  task: string; // queue path, e.g. departments/engineering/queue/010-x.md
  branch: string;
  worktree: string;
  status: SlotStatus;
  pid?: number;
  started: string;
  finished?: string;
}
export interface SlotState { slots: Slot[] }

export async function readState(file = STATE_FILE): Promise<SlotState> {
  const f = Bun.file(file);
  if (!(await f.exists())) return { slots: [] };
  return JSON.parse(await f.text()) as SlotState;
}

export async function writeState(state: SlotState, file = STATE_FILE) {
  await $`mkdir -p ${file.replace(/\/[^/]+$/, "")}`;
  await Bun.write(file, JSON.stringify(state, null, 2) + "\n");
}

export function freeSlotId(state: SlotState, max = MAX_SLOTS): number | null {
  const used = new Set(state.slots.map((s) => s.id));
  for (let i = 0; i < max; i++) if (!used.has(i)) return i;
  return null;
}

export function branchFor(id: number, task: string): string {
  const name = task.replace(/^.*\//, "").replace(/\.md$/, "").replace(/[^A-Za-z0-9._-]+/g, "-");
  return `slot/${id}/${name}`;
}

// Claim a free slot for a task: create its worktree and branch from HEAD and
// record it as running. Returns null if every slot is busy or the task is
// already in a slot.
// A task file is in flight if any slot (running or waiting-merge) holds it.
export const taskInFlight = (state: SlotState, task: string) => state.slots.some((s) => s.task === task);

export async function claimSlot(task: string, file = STATE_FILE): Promise<Slot | null> {
  const state = await readState(file);
  if (taskInFlight(state, task)) return null;
  const id = freeSlotId(state);
  if (id === null) return null;
  const branch = branchFor(id, task);
  const worktree = `worktrees/slot-${id}`;
  // Reuse an existing branch (e.g. one requeued after a conflict) so its work
  // isn't lost; otherwise branch from HEAD.
  const exists = (await $`git rev-parse --verify --quiet refs/heads/${branch}`.quiet().nothrow()).exitCode === 0;
  if (exists) await $`git worktree add ${worktree} ${branch}`.quiet();
  else await $`git worktree add -b ${branch} ${worktree} HEAD`.quiet();
  const slot: Slot = { id, task, branch, worktree, status: "running", started: new Date().toISOString() };
  state.slots.push(slot);
  await writeState(state, file);
  return slot;
}

export async function markWaitingMerge(id: number, file = STATE_FILE) {
  const state = await readState(file);
  const s = state.slots.find((x) => x.id === id);
  if (!s) return;
  s.status = "waiting-merge";
  s.finished = new Date().toISOString();
  delete s.pid;
  await writeState(state, file);
}

// Free a slot after its branch is merged (or abandoned): remove the worktree
// and drop it from state. The branch is kept for the merge step to delete.
export async function releaseSlot(id: number, file = STATE_FILE) {
  const state = await readState(file);
  const s = state.slots.find((x) => x.id === id);
  if (!s) return;
  await $`git worktree remove --force ${s.worktree}`.quiet().nothrow();
  state.slots = state.slots.filter((x) => x.id !== id);
  await writeState(state, file);
}

export const waitingMerge = (state: SlotState) => state.slots.filter((s) => s.status === "waiting-merge");
export const running = (state: SlotState) => state.slots.filter((s) => s.status === "running");

export async function setPid(id: number, pid: number, file = STATE_FILE) {
  const state = await readState(file);
  const s = state.slots.find((x) => x.id === id);
  if (!s) return;
  s.pid = pid;
  await writeState(state, file);
}

export function isAlive(pid: number | undefined): boolean {
  if (!pid) return false;
  try { process.kill(pid, 0); return true; } catch { return false; }
}

// Hung workers: kill a running slot's process once it exceeds timeoutMs.
// Returns true if it was killed (the caller requeues with reason "timeout").
export function killIfOverdue(slot: Slot, timeoutMs: number, now = Date.now()): boolean {
  if (!timeoutMs || !isAlive(slot.pid)) return false;
  if (now - Date.parse(slot.started) < timeoutMs) return false;
  try { process.kill(slot.pid!, "SIGKILL"); } catch { return false; }
  return true;
}
