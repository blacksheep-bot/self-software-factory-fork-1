// Idle ratio: share of the last `n` worker passes in the iteration log that started nothing.
export function idleRatio(log: string, n = 20): number | null {
  const passes = [...log.matchAll(/started: ([^;\n]*)/g)].map((m) => m[1]!.trim()).slice(-n);
  if (!passes.length) return null;
  return passes.filter((s) => s === "none").length / passes.length;
}

// When the factory is too idle, pick one department head to run despite
// recentlyIdle: the one with the largest goal gap, approximated as the empty
// queue whose head ran longest ago (never run = largest gap).
export const IDLE_OVERRIDE = 0.4;
export function headToWake(ratio: number | null, depts: { name: string; queued: number; lastRun: number | null }[]): string | null {
  if (ratio === null || ratio <= IDLE_OVERRIDE) return null;
  const empty = depts.filter((d) => d.queued === 0);
  if (!empty.length) return null;
  return empty.reduce((a, b) => ((b.lastRun ?? 0) < (a.lastRun ?? 0) ? b : a)).name;
}
