// Colour by lineage: each live cell carries a hue; newborns inherit the circular mean of parents ± drift.
import { step, rng, type Grid } from "./life";

export const FOUNDERS = 6;
export const DRIFT_DEG = 2;

export function circularMean(hues: number[]): number {
  let x = 0, y = 0;
  for (const h of hues) { const r = (h * Math.PI) / 180; x += Math.cos(r); y += Math.sin(r); }
  return (((Math.atan2(y, x) * 180) / Math.PI) + 360) % 360;
}

/** Founder hue for a cell: evenly spaced, picked at random. */
export function seedHues(g: Grid, rand: () => number): Float32Array {
  const hues = new Float32Array(g.cells.length);
  for (let i = 0; i < hues.length; i++)
    if (g.cells[i]) hues[i] = Math.floor(rand() * FOUNDERS) * (360 / FOUNDERS);
  return hues;
}

/** Advance grid and hues. Survivors keep hue; newborns take parents' mean + U(-δ, δ). */
export function stepHues(g: Grid, hues: Float32Array, rand: () => number): { g: Grid; hues: Float32Array } {
  const next = step(g);
  const { w, h } = g;
  const out = new Float32Array(hues.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!next.cells[i]) continue;
    if (g.cells[i]) { out[i] = hues[i]!; continue; }
    const parents: number[] = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const j = ((y + dy + h) % h) * w + ((x + dx + w) % w);
      if ((dx || dy) && g.cells[j]) parents.push(hues[j]!);
    }
    out[i] = (circularMean(parents) + (rand() * 2 - 1) * DRIFT_DEG + 360) % 360;
  }
  return { g: next, hues: out };
}

export { rng };
