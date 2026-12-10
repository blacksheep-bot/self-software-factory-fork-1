import type { Grid } from "./life";

export const TILE = 16, ALPHA = 0.05, HYST = 1.5, DWELL = 150;

/** Per-tile count of cells differing from their state 2 ticks ago (ignores period-2 oscillators). */
export function noveltyScores(now: Grid, twoAgo: Grid, tile = TILE): number[] {
  const tw = Math.ceil(now.w / tile), th = Math.ceil(now.h / tile);
  const s = new Array(tw * th).fill(0);
  for (let y = 0; y < now.h; y++) for (let x = 0; x < now.w; x++) {
    const i = y * now.w + x;
    if (now.cells[i] !== twoAgo.cells[i]) s[Math.floor(y / tile) * tw + Math.floor(x / tile)]++;
  }
  return s;
}

/** Stateful camera: feed one grid per tick, returns the focused tile index. */
export function dramaCamera(opts = { alpha: ALPHA, hyst: HYST, dwell: DWELL }) {
  let hist: Grid[] = [], ema: number[] = [], current = -1, since = 0;
  return {
    get ema() { return ema; },
    update(g: Grid): number {
      hist.push(g); if (hist.length > 3) hist.shift();
      since++;
      if (hist.length < 3) return current;
      const s = noveltyScores(g, hist[0]!);
      if (ema.length !== s.length) ema = s.map(() => 0);
      for (let i = 0; i < s.length; i++) ema[i] = ema[i]! + opts.alpha * (s[i]! - ema[i]!);
      let best = 0;
      for (let i = 1; i < ema.length; i++) if (ema[i]! > ema[best]!) best = i;
      if (current < 0) { if (ema[best]! > 0) { current = best; since = 0; } }
      else if (best !== current && since >= opts.dwell && ema[best]! >= opts.hyst * ema[current]! && ema[best]! > 0) {
        current = best; since = 0;
      }
      return current;
    },
  };
}

/** Ease a value toward a target (per frame). */
export const ease = (from: number, to: number, k = 0.15) => from + (to - from) * k;
