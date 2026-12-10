// Ring buffer of population counts + y scaling for the sparkline.
export class Ring {
  private buf: number[] = [];
  constructor(readonly cap = 400) {}
  push(v: number) { this.buf.push(v); if (this.buf.length > this.cap) this.buf.shift(); }
  values() { return this.buf.slice(); }
}

// y range auto-scaled, padded to at least 10% of max so flat lines don't jitter.
export function yRange(vals: number[]): [number, number] {
  if (!vals.length) return [0, 1];
  let lo = Math.min(...vals), hi = Math.max(...vals);
  const minSpan = Math.max(1, hi * 0.1);
  if (hi - lo < minSpan) { const mid = (hi + lo) / 2; lo = mid - minSpan / 2; hi = mid + minSpan / 2; }
  return [lo, hi];
}

export function points(vals: number[], w: number, h: number, cap: number): [number, number][] {
  const [lo, hi] = yRange(vals);
  return vals.map((v, i) => [(i / Math.max(1, cap - 1)) * w, h - ((v - lo) / (hi - lo)) * h]);
}
