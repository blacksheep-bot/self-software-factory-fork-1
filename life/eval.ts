// Gated eval: cheap sanity checks first, long sim only for survivors.
import { liveCount, randomGrid, type Grid } from "./life";

export type Ruleset = { name: string; step: (g: Grid) => Grid };
export type EvalResult =
  | { pass: false; stage: "gate"; reason: string; stepsRun: number }
  | { pass: true; stage: "full"; finalLive: number; stepsRun: number };

export type EvalOpts = { seed?: number; size?: number; gateSteps?: number; fullSteps?: number };

// Short check: population must not hit zero within gateSteps.
export function cheapGate(r: Ruleset, g: Grid, gateSteps: number): { ok: boolean; reason: string; stepsRun: number; grid: Grid } {
  for (let i = 1; i <= gateSteps; i++) {
    g = r.step(g);
    if (liveCount(g) === 0) return { ok: false, reason: `extinct at step ${i}`, stepsRun: i, grid: g };
  }
  return { ok: true, reason: "", stepsRun: gateSteps, grid: g };
}

export function evaluate(r: Ruleset, o: EvalOpts = {}): EvalResult {
  const { seed = 1, size = 32, gateSteps = 50, fullSteps = 2000 } = o;
  const gate = cheapGate(r, randomGrid(size, size, seed), gateSteps);
  if (!gate.ok) return { pass: false, stage: "gate", reason: gate.reason, stepsRun: gate.stepsRun };
  let g = gate.grid;
  for (let i = gateSteps; i < fullSteps; i++) g = r.step(g);
  return { pass: true, stage: "full", finalLive: liveCount(g), stepsRun: fullSteps };
}
