// Headless Conway's Game of Life (tier 1). Toroidal grid.
export type Grid = { w: number; h: number; cells: Uint8Array };

export function emptyGrid(w: number, h: number): Grid {
  return { w, h, cells: new Uint8Array(w * h) };
}

/** Deterministic PRNG (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomGrid(w: number, h: number, seed: number, density = 0.3): Grid {
  const g = emptyGrid(w, h);
  const r = rng(seed);
  for (let i = 0; i < g.cells.length; i++) g.cells[i] = r() < density ? 1 : 0;
  return g;
}

export function fromRows(rows: string[]): Grid {
  const h = rows.length, w = rows[0]!.length;
  const g = emptyGrid(w, h);
  rows.forEach((row, y) => [...row].forEach((c, x) => (g.cells[y * w + x] = c === "#" ? 1 : 0)));
  return g;
}

function stamp(w: number, h: number, rows: string[], ox = 1, oy = 1): Grid {
  const g = emptyGrid(w, h);
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === "#") g.cells[((y + oy) % h) * w + ((x + ox) % w)] = 1;
  }));
  return g;
}
export const glider = (w = 16, h = 16) => stamp(w, h, [".#.", "..#", "###"]);
export const blinker = (w = 16, h = 16) => stamp(w, h, ["###"], 1, 2);
export const soup = (w = 16, h = 16, seed = 1) => randomGrid(w, h, seed);

/** Dropdown options -> seed functions. */
export const PATTERNS = { glider, blinker, soup } as const;
export type PatternName = keyof typeof PATTERNS;
export function seedPattern(name: PatternName, w = 16, h = 16): Grid {
  return PATTERNS[name](w, h);
}

export function toRows(g: Grid): string[] {
  const out: string[] = [];
  for (let y = 0; y < g.h; y++) {
    let s = "";
    for (let x = 0; x < g.w; x++) s += g.cells[y * g.w + x] ? "#" : ".";
    out.push(s);
  }
  return out;
}

export function step(g: Grid): Grid {
  const { w, h, cells } = g;
  const next = emptyGrid(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let n = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          if (dx || dy) n += cells[((y + dy + h) % h) * w + ((x + dx + w) % w)]!;
        }
      const alive = cells[y * w + x];
      next.cells[y * w + x] = n === 3 || (alive && n === 2) ? 1 : 0;
    }
  }
  return next;
}

export function liveCount(g: Grid): number {
  let c = 0;
  for (const v of g.cells) c += v;
  return c;
}

export type RunResult = {
  seed: number; width: number; height: number; steps: number;
  counts: number[]; // counts[i] = live cells after i steps (counts[0] = initial)
  snapshots: Record<string, string[]>;
};

export function run(seed: number, width: number, height: number, steps: number,
  snapshotAt = [100, 1000, 5000]): RunResult {
  let g = randomGrid(width, height, seed);
  const counts = [liveCount(g)];
  const snapshots: Record<string, string[]> = {};
  for (let i = 1; i <= steps; i++) {
    g = step(g);
    counts.push(liveCount(g));
    if (snapshotAt.includes(i)) snapshots[i] = toRows(g);
  }
  return { seed, width, height, steps, counts, snapshots };
}

if (import.meta.main) {
  const [seed = "1", size = "64", steps = "5000", out = `life-run-${seed}.json`] = Bun.argv.slice(2);
  const [w, h] = size.split("x").map(Number) as [number, number?];
  const res = run(Number(seed), w, h ?? w, Number(steps));
  await Bun.write(out, JSON.stringify(res));
  console.log(`wrote ${out}: ${res.steps} steps, final live=${res.counts.at(-1)}`);
}
