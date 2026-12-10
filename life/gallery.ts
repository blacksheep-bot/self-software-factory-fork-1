// Seed gallery: pre-run Wa-Tor seeds, drop ones where a species died. Spec: docs/research/seed-gallery.md
import { seedWorld, step, counts, type World } from "./wator";

export type Thumb = { seed: number; world: World; fish: number[]; sharks: number[] };

export function runSeed(seed: number, ticks: number, size: number): Thumb {
  const world = seedWorld(size, size, seed);
  const fish: number[] = [], sharks: number[] = [];
  for (let i = 0; i < ticks; i++) { step(world); const c = counts(world); fish.push(c.fish); sharks.push(c.sharks); }
  return { seed, world, fish, sharks };
}

export const extinct = (t: Pick<Thumb, "fish" | "sharks">) => t.fish.at(-1) === 0 || t.sharks.at(-1) === 0;

/** Fill n slots with live seeds; replace extinct ones, at most maxRetries replacements in total. */
export function pickSeeds(nextSeed: () => number, n = 9, ticks = 300, size = 120, maxRetries = 20,
  runner: (seed: number) => Pick<Thumb, "fish" | "sharks"> & { seed: number } = s => runSeed(s, ticks, size)) {
  const out: ReturnType<typeof runner>[] = [];
  let retries = 0;
  while (out.length < n) {
    const t = runner(nextSeed());
    if (!extinct(t) || retries >= maxRetries) out.push(t); else retries++;
  }
  return out;
}
