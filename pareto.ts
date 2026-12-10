// Pareto fitness: named metrics per candidate, higher is better. Keep the non-dominated set.
export type Metrics = Record<string, number>;
export interface Candidate<T = unknown> { id: string; metrics: Metrics; value?: T }

// a dominates b: >= on every metric (union of keys, missing = -Infinity), > on at least one.
export function dominates(a: Metrics, b: Metrics): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  let better = false;
  for (const k of keys) {
    const x = a[k] ?? -Infinity, y = b[k] ?? -Infinity;
    if (x < y) return false;
    if (x > y) better = true;
  }
  return better;
}

// Non-dominated candidates. Ties (identical vectors) are all kept, input order preserved.
export function paretoFront<T>(cands: Candidate<T>[]): Candidate<T>[] {
  return cands.filter((c) => !cands.some((o) => o !== c && dominates(o.metrics, c.metrics)));
}
