// Eval runs: logs/evals.jsonl, one JSON object per line:
// {"at":"ISO","ruleset":"name","metrics":{"survival":0.8,"diversity":3}}
export type EvalRun = { at: string; ruleset: string; metrics: Record<string, number> };

export function parseEvals(jsonl: string, limit = 20): EvalRun[] {
  const runs: EvalRun[] = [];
  for (const line of jsonl.split("\n")) {
    if (!line.trim()) continue;
    try {
      const r = JSON.parse(line);
      if (typeof r?.ruleset === "string" && r.metrics && typeof r.metrics === "object")
        runs.push({ at: String(r.at ?? ""), ruleset: r.ruleset, metrics: r.metrics });
    } catch {}
  }
  return runs.slice(-limit).reverse();
}

export const metricNames = (runs: EvalRun[]) => [...new Set(runs.flatMap((r) => Object.keys(r.metrics)))].sort();
