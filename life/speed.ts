// Map gens/sec (clamped 1-30) to tick interval in ms. Bad input -> 10 gens/sec.
export function intervalMs(gensPerSec: number): number {
  const r = Number.isFinite(gensPerSec) ? Math.min(30, Math.max(1, Math.round(gensPerSec))) : 10;
  return Math.round(1000 / r);
}
