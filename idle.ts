// Idle ratio: share of the last `n` worker passes in the iteration log that started nothing.
export function idleRatio(log: string, n = 20): number | null {
  const passes = [...log.matchAll(/started: ([^;\n]*)/g)].map((m) => m[1]!.trim()).slice(-n);
  if (!passes.length) return null;
  return passes.filter((s) => s === "none").length / passes.length;
}
