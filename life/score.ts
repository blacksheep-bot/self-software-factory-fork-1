// Multi-seed M1–M6 scorer for Life (docs/fitness/tier-1.md). Lenia/Wa-Tor: follow-up task.
import { peaks } from "./wator";
import { randomGrid, step, liveCount, type Grid } from "./life";

export type Tier = "1" | "1.5";
export type SeedScore = { seed: number; live: number[]; churn: number[]; period: number | null; final: Grid; crashes: [number, number]; depth: number };
const SNAPS = [100, 1000, 5000];

const diff = (a: Grid, b: Grid) => { let n = 0; for (let i = 0; i < a.cells.length; i++) if (a.cells[i] !== b.cells[i]) n++; return n; };

export function scoreSeed(g: Grid, seed: number, steps = 5000): SeedScore {
  const live: number[] = [], churn: number[] = [], hashes = new Map<string, number>();
  const snaps = SNAPS.filter(s => s <= steps); let period: number | null = null;
  const N = g.cells.length, mass: number[] = [];
  for (let t = 1; t <= steps + 1; t++) {
    const next = step(g); mass.push(liveCount(g));
    if (snaps.includes(t - 1)) { live.push(liveCount(g) / N); churn.push(diff(g, next) / N); }
    if (t - 1 >= steps - 1000 && period === null) {
      const h = Buffer.from(g.cells).toString("base64"), prev = hashes.get(h);
      if (prev !== undefined) period = t - 1 - prev; else hashes.set(h, t - 1);
    }
    if (t <= steps) g = next;
  }
  const sm = mass.map((_, i) => { const a = mass.slice(Math.max(0, i - 19), i + 1); return a.reduce((x, y) => x + y, 0) / a.length; });
  const pk = peaks(sm, 20, 0.2);
  const depth = pk.reduce((d, i) => { let m = sm[i]!; for (let j = i + 1; j < sm.length && sm[j]! <= sm[i]!; j++) m = Math.min(m, sm[j]!); return Math.max(d, m ? sm[i]! / m : Infinity); }, 1);
  const crashes: [number, number] = [pk.filter(i => i >= 100 && i < 1000).length, pk.filter(i => i >= 1000 && i <= 5000).length];
  return { seed, live, churn, period, final: g, crashes, depth };
}

// M6: entropy of 10-bin magnitude histogram over live cells (mag > eps), ÷ log(10). Binary Life → 0.
export function m6(cells: ArrayLike<number>, max = 1, eps = 0.05): number {
  const h = new Array(10).fill(0); let n = 0;
  for (let i = 0; i < cells.length; i++) { const v = cells[i]! / max; if (v > eps) { h[Math.min(9, Math.floor(v * 10))]++; n++; } }
  return n ? -h.reduce((e, c) => c ? e + (c / n) * Math.log(c / n) : e, 0) / Math.log(10) : 0;
}

export function gates(s: SeedScore, tier: Tier) {
  const c = s.churn, last = c[c.length - 1] ?? 0;
  return {
    M1: s.live.every(x => x > 0 && x <= 0.9),
    M2: tier === "1" ? last > 0 : last >= 0.01 && last >= 0.25 * (c[0] ?? 0),
    M5: s.period === null || s.period > 1000,
    M6: tier === "1" ? true : m6(s.final.cells) >= 0.5,
  };
}

export function aggregate(scores: SeedScore[], tier: Tier) {
  const N = scores[0]!.final.cells.length; let sum = 0, pairs = 0;
  for (let i = 0; i < scores.length; i++) for (let j = i + 1; j < scores.length; j++) { sum += diff(scores[i]!.final, scores[j]!.final) / N; pairs++; }
  const dist = pairs ? sum / pairs : 0;
  const L = scores.map(s => s.live[s.live.length - 1] ?? 0), m = L.reduce((a, b) => a + b, 0) / L.length;
  const cv = m ? Math.sqrt(L.reduce((a, b) => a + (b - m) ** 2, 0) / L.length) / m : 0;
  const m4 = scores.filter(s => s.crashes[1] >= 2).length;
  return { dist, cv, M3: tier === "1" ? dist > 0 : dist >= 0.05 && cv >= 0.1, M4: tier === "1" ? true : m4 >= Math.min(3, scores.length) };
}

if (import.meta.main) {
  const tier = (process.argv[2] ?? "1") as Tier, n = Number(process.argv[3] ?? 5), size = Number(process.argv[4] ?? 128);
  const scores = Array.from({ length: n }, (_, i) => scoreSeed(randomGrid(size, size, i + 1), i + 1));
  for (const s of scores) console.log(JSON.stringify({ seed: s.seed, live: s.live, churn: s.churn, period: s.period, crashes: s.crashes, depth: s.depth, ...gates(s, tier) }));
  console.log(JSON.stringify({ tier, ...aggregate(scores, tier) }));
}
