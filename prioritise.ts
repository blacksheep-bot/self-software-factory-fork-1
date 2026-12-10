// Overseer's prioritisation matrix: given department queues and the number of
// free slots, choose which tasks to start. One slot is reserved for research
// departments (unless research already occupies a slot); if research has no
// work, that slot goes to others. Remaining slots are filled round-robin
// across departments, taking each queue's top (first-sorted) task.

export interface DeptQueue {
  dept: string;
  research: boolean;
  tasks: string[]; // already in priority (sorted) order
}

export const RESEARCH_DEPTS = ["game-research", "religious-scholars", "factory-research"];

export function prioritise(
  queues: DeptQueue[],
  freeSlots: number,
  researchRunning = false,
): string[] {
  const remaining = queues.map((q) => ({ ...q, tasks: [...q.tasks] }));
  const chosen: string[] = [];
  if (freeSlots <= 0) return chosen;

  if (!researchRunning) {
    const r = remaining.find((q) => q.research && q.tasks.length);
    if (r) chosen.push(r.tasks.shift()!);
  }

  while (chosen.length < freeSlots) {
    let took = false;
    for (const q of remaining) {
      if (chosen.length >= freeSlots) break;
      if (q.tasks.length) { chosen.push(q.tasks.shift()!); took = true; }
    }
    if (!took) break;
  }
  return chosen;
}
