// Tier 3: Wa-Tor with prey regrowth. Spec: docs/research/two-species-ruleset.md
import { rng } from "./life";

export const EMPTY = 0, FISH = 1, SHARK = 2, WALL = 3;
export type Params = { fishBreed: number; sharkBreed: number; sharkGain: number; regrow: number };
export const DEFAULTS: Params = { fishBreed: 3, sharkBreed: 10, sharkGain: 3, regrow: 0.0005 };
export type World = {
  w: number; h: number; kind: Uint8Array; age: Int32Array; energy: Int32Array;
  done: Int32Array; tick: number; rand: () => number; p: Params;
};

export function seedWorld(w: number, h: number, seed: number, p: Params = DEFAULTS): World {
  const n = w * h, rand = rng(seed);
  const wd: World = { w, h, kind: new Uint8Array(n), age: new Int32Array(n), energy: new Int32Array(n),
    done: new Int32Array(n).fill(-1), tick: 0, rand, p };
  for (let i = 0; i < n; i++) {
    const r = rand();
    if (r < 0.3) { wd.kind[i] = FISH; wd.age[i] = Math.floor(rand() * 3); }
    else if (r < 0.35) { wd.kind[i] = SHARK; wd.age[i] = Math.floor(rand() * 10); wd.energy[i] = 3; }
  }
  return wd;
}

export function step(wd: World): void {
  const { w, h, kind, age, energy, done, rand, p } = wd;
  const t = ++wd.tick;
  const list: number[] = [];
  for (let i = 0; i < kind.length; i++) if (kind[i] && kind[i] !== WALL) list.push(i);
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); const s = list[i]!; list[i] = list[j]!; list[j] = s; }
  const nb = [0, 0, 0, 0], pick: number[] = [];
  const neigh = (i: number) => {
    const x = i % w, y = (i - x) / w;
    nb[0] = y * w + (x + 1) % w; nb[1] = y * w + (x + w - 1) % w;
    nb[2] = ((y + 1) % h) * w + x; nb[3] = ((y + h - 1) % h) * w + x;
  };
  const choose = (k: number) => { pick.length = 0; for (const c of nb) if (kind[c] === k) pick.push(c); return pick.length ? pick[Math.floor(rand() * pick.length)]! : -1; };
  for (const i of list) {
    if (done[i] === t || !kind[i]) continue;
    neigh(i);
    if (kind[i] === FISH) {
      const a = age[i]! + 1, to = choose(EMPTY);
      if (to < 0) { age[i] = a; continue; }
      kind[to] = FISH; done[to] = t; kind[i] = EMPTY;
      if (a >= p.fishBreed) { age[to] = 0; kind[i] = FISH; age[i] = 0; done[i] = t; } else age[to] = a;
    } else {
      const a = age[i]! + 1; let e = energy[i]! - 1;
      let to = choose(FISH);
      if (to >= 0) e += p.sharkGain; else to = choose(EMPTY);
      if (to < 0) { if (e <= 0) kind[i] = EMPTY; else { age[i] = a; energy[i] = e; } continue; }
      kind[i] = EMPTY;
      if (e <= 0) { if (kind[to] === FISH) kind[to] = EMPTY; continue; } // eats then starves: cell empties
      kind[to] = SHARK; done[to] = t;
      if (a >= p.sharkBreed) {
        const child = Math.floor(e / 2);
        age[to] = 0; energy[to] = e - child;
        if (child > 0) { kind[i] = SHARK; age[i] = 0; energy[i] = child; done[i] = t; }
      } else { age[to] = a; energy[to] = e; }
    }
  }
  for (let i = 0; i < kind.length; i++)
    if (!kind[i] && rand() < p.regrow) { kind[i] = FISH; age[i] = 0; done[i] = t; }
}

/** River-fords preset (docs/research/territory-borders.md): vertical river `width` cells wide at the
 *  centre, with `fords` gaps of `fordLen` cells at seeded rows. Kills whatever sits on the river. Returns ford start rows. */
export function riverFords(wd: World, seed: number, width = 4, fords = 2, fordLen = 6): number[] {
  const rand = rng(seed ^ 0x5eed), x0 = Math.floor((wd.w - width) / 2), ys: number[] = [];
  const seg = Math.floor(wd.h / fords);
  for (let f = 0; f < fords; f++) ys.push(f * seg + Math.floor(rand() * (seg - fordLen)));
  for (let y = 0; y < wd.h; y++) {
    if (ys.some((s) => y >= s && y < s + fordLen)) continue;
    for (let x = x0; x < x0 + width; x++) { const i = y * wd.w + x; wd.kind[i] = WALL; wd.age[i] = 0; wd.energy[i] = 0; }
  }
  return ys;
}

/** Ridges-with-passes preset: `ridges` horizontal ridges `width` rows thick, evenly spaced, with a `passLen`-cell
 *  pass every `every` cells. Kills whatever sits on the ridge. Returns ridge start rows. */
export function ridgesPasses(wd: World, ridges = 2, width = 3, every = 20, passLen = 4): number[] {
  const ys: number[] = [];
  for (let r = 0; r < ridges; r++) ys.push(Math.floor(((r + 1) * wd.h) / (ridges + 1)) - Math.floor(width / 2));
  for (const y0 of ys) for (let y = y0; y < y0 + width; y++) for (let x = 0; x < wd.w; x++) {
    if (x % every < passLen) continue;
    const i = y * wd.w + x; wd.kind[i] = WALL; wd.age[i] = 0; wd.energy[i] = 0;
  }
  return ys;
}

export function counts(wd: World) {
  let fish = 0, sharks = 0;
  for (const k of wd.kind) k === FISH ? fish++ : k === SHARK && sharks++;
  return { fish, sharks };
}

export function run(seed: number, ticks: number, size = 200, p: Params = DEFAULTS) {
  const wd = seedWorld(size, size, seed, p);
  const fish: number[] = [], sharks: number[] = [];
  for (let i = 0; i < ticks; i++) { step(wd); const c = counts(wd); fish.push(c.fish); sharks.push(c.sharks); }
  return { fish, sharks };
}

/** Shark peaks: local max over ±window followed by a ≥30% drop before the next rise above it. */
export function peaks(xs: number[], window = 20, drop = 0.3): number[] {
  const out: number[] = [];
  for (let i = window; i < xs.length - window; i++) {
    const v = xs[i]!; let ok = v > 0;
    for (let j = i - window; j <= i + window && ok; j++) if (xs[j]! > v || (xs[j] === v && j < i)) ok = false;
    if (!ok) continue;
    let min = v;
    for (let j = i + 1; j < xs.length && xs[j]! <= v; j++) min = Math.min(min, xs[j]!);
    if (min <= (1 - drop) * v) out.push(i);
  }
  return out;
}

/** Spec check: shark peaks each preceded by a fish peak within 80 ticks. Returns lags of matched peaks. */
export function analyse(fish: number[], sharks: number[]) {
  const sp = peaks(sharks), fp = peaks(fish);
  const lags = sp.map((s) => { const f = fp.filter((x) => x <= s && s - x <= 80).pop(); return f === undefined ? -1 : s - f; });
  const periods = sp.slice(1).map((s, i) => s - sp[i]!);
  return { sharkPeaks: sp, lags, periods, matched: lags.filter((l) => l >= 0).length };
}
