// Multi-seed M1–M3, M5 scorer for Life (docs/fitness/tier-1.md). Lenia/Wa-Tor: follow-up task.
import { randomGrid, step, liveCount, type Grid } from "./life";

export type Tier = "1" | "1.5";
export type SeedScore = { seed: number; live: number[]; churn: number[]; period: number | null; final: Grid };
const SNAPS = [100, 1000, 5000];

const diff = (a: Grid, b: Grid) => { let n = 0; for (let i = 0; i < a.cells.length; i++) if (a.cells[i] !== b.cells[i]) n++; return n; };

export function scoreSeed(g: Grid, seed: number, steps = 5000): SeedScore {
  const live: number[] = [], churn: number[] = [], hashes = new Map<string, number>();
  const snaps = SNAPS.filter(s => s <= steps); let period: number | null = null;
  const N = g.cells.length;
  for (let t = 1; t <= steps + 1; t++) {
    const next = step(g);
    if (snaps.includes(t - 1)) { live.push(liveCount(g) / N); churn.push(diff(g, next) / N); }
    if (t - 1 >= steps - 1000 && period === null) {
      const h = Buffer.from(g.cells).toString("base64"), prev = hashes.get(h);
      if (prev !== undefined) period = t - 1 - prev; else hashes.set(h, t - 1);
    }
    if (t <= steps) g = next;
  }
  return { seed, live, churn, period, final: g };
}

export function gates(s: SeedScore, tier: Tier) {
  const c = s.churn, last = c[c.length - 1] ?? 0;
  return {
    M1: s.live.every(x => x > 0 && x <= 0.9),
    M2: tier === "1" ? last > 0 : last >= 0.01 && last >= 0.25 * (c[0] ?? 0),
    M5: s.period === null || s.period > 1000,
  };
}

export function aggregate(scores: SeedScore[], tier: Tier) {
  const N = scores[0]!.final.cells.length; let sum = 0, pairs = 0;
  for (let i = 0; i < scores.length; i++) for (let j = i + 1; j < scores.length; j++) { sum += diff(scores[i]!.final, scores[j]!.final) / N; pairs++; }
  const dist = pairs ? sum / pairs : 0;
  const L = scores.map(s => s.live[s.live.length - 1] ?? 0), m = L.reduce((a, b) => a + b, 0) / L.length;
  const cv = m ? Math.sqrt(L.reduce((a, b) => a + (b - m) ** 2, 0) / L.length) / m : 0;
  return { dist, cv, M3: tier === "1" ? dist > 0 : dist >= 0.05 && cv >= 0.1 };
}

if (import.meta.main) {
  const tier = (process.argv[2] ?? "1") as Tier, n = Number(process.argv[3] ?? 5), size = Number(process.argv[4] ?? 128);
  const scores = Array.from({ length: n }, (_, i) => scoreSeed(randomGrid(size, size, i + 1), i + 1));
  for (const s of scores) console.log(JSON.stringify({ seed: s.seed, live: s.live, churn: s.churn, period: s.period, ...gates(s, tier) }));
  console.log(JSON.stringify({ tier, ...aggregate(scores, tier) }));
}
