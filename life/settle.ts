// Settled-grid detector: counts consecutive "calm" gens where <0.5% of cells
// differ from the grid 2 gens back (catches still lifes and period-2 oscillators).
import type { Grid } from "./life";

export const CALM_FRAC = 0.005, CALM_GENS = 50;

export function diffFrac(a: Grid, b: Grid): number {
  let d = 0;
  for (let i = 0; i < a.cells.length; i++) if (a.cells[i] !== b.cells[i]) d++;
  return d / a.cells.length;
}

/** Feed each new grid; returns true once CALM_GENS calm gens in a row are seen. */
export function settleDetector(gens = CALM_GENS, frac = CALM_FRAC) {
  const hist: Grid[] = [];
  let calm = 0;
  return (g: Grid): boolean => {
    hist.push(g);
    if (hist.length > 3) hist.shift();
    if (hist.length === 3) calm = diffFrac(g, hist[0]!) < frac ? calm + 1 : 0;
    return calm >= gens;
  };
}
