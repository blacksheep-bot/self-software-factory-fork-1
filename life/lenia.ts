// Magnitude Life (tier 1.5): single-channel Lenia. Cells hold 0..1. Toroidal grid.
// Per docs/research/magnitude-life.md: ring kernel, growth G(U) = 2·exp(-((U-μ)²)/(2σ²)) - 1, A += dt·G(U).
import { rng } from "./life";

export type Field = { w: number; h: number; cells: Float32Array };
export type Params = { R: number; mu: number; sigma: number; dt: number };
export const DEFAULTS: Params = { R: 13, mu: 0.15, sigma: 0.015, dt: 0.1 };

type Kernel = { dx: Int32Array; dy: Int32Array; wt: Float32Array };
const kcache = new Map<number, Kernel>();
/** One-ring bump kernel, normalised to sum 1. */
export function kernel(R: number): Kernel {
  let k = kcache.get(R);
  if (k) return k;
  const dx: number[] = [], dy: number[] = [], wt: number[] = [];
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
    const r = Math.hypot(x, y) / R;
    if (r === 0 || r >= 1) continue;
    dx.push(x); dy.push(y); wt.push(Math.exp(4 - 1 / (r * (1 - r))));
  }
  const s = wt.reduce((a, b) => a + b, 0);
  k = { dx: Int32Array.from(dx), dy: Int32Array.from(dy), wt: Float32Array.from(wt.map(v => v / s)) };
  kcache.set(R, k);
  return k;
}

export const growth = (u: number, p: Params) => 2 * Math.exp(-((u - p.mu) ** 2) / (2 * p.sigma ** 2)) - 1;

export function step(f: Field, p: Params = DEFAULTS): Field {
  const { w, h, cells } = f;
  const { dx, dy, wt } = kernel(p.R);
  const next = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let u = 0;
    for (let i = 0; i < wt.length; i++)
      u += wt[i]! * cells[((y + dy[i]! + h) % h) * w + ((x + dx[i]! + w) % w)]!;
    const v = cells[y * w + x]! + p.dt * growth(u, p);
    next[y * w + x] = v < 0 ? 0 : v > 1 ? 1 : v;
  }
  return { w, h, cells: next };
}

/** Random blob of noise in the centre (Lenia needs a patch, not uniform noise). */
export function randomField(w: number, h: number, seed: number, patch = 0.4): Field {
  const r = rng(seed), cells = new Float32Array(w * h);
  const pw = Math.floor(w * patch), ph = Math.floor(h * patch);
  const x0 = (w - pw) >> 1, y0 = (h - ph) >> 1;
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) cells[(y0 + y) * w + x0 + x] = r();
  return { w, h, cells };
}

export const mass = (f: Field) => f.cells.reduce((a, b) => a + b, 0);

export function run(seed: number, w: number, h: number, steps: number, p: Params = DEFAULTS) {
  let f = randomField(w, h, seed);
  const masses = [mass(f)];
  for (let i = 0; i < steps; i++) { f = step(f, p); masses.push(mass(f)); }
  return { seed, width: w, height: h, steps, params: p, masses };
}

if (import.meta.main) {
  const [seed = "1", size = "64", steps = "100", out] = Bun.argv.slice(2);
  const [w, h = w] = size.split("x").map(Number) as [number, number?];
  const res = run(Number(seed), w, h!, Number(steps));
  const json = JSON.stringify(res);
  if (out) await Bun.write(out, json); else console.log(json);
}
