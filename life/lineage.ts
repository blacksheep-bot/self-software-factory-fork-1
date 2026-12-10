// Named lineages: syllable names per founder hue, top-N ranking, extinction rule.
const SYL = ["ka", "lo", "mi", "ra", "to", "ve", "zu", "ni", "sa", "do", "re", "pa"];
export const EXTINCT_AFTER = 20;

export function nameFor(hue: number): string {
  let h = (Math.floor(hue) * 2654435761) >>> 0;
  let s = "";
  for (let i = 0; i < 3; i++) { s += SYL[h % SYL.length]; h = Math.floor(h / SYL.length); }
  return s[0]!.toUpperCase() + s.slice(1);
}

export type Lineage = { hue: number; name: string; born: number; cells: number; zeroFor: number; extinct: boolean };

export class Lineages {
  map = new Map<number, Lineage>();
  tick = 0;
  // counts: hue -> cell count this tick. Returns ticker lines for extinctions.
  step(counts: Map<number, number>): string[] {
    this.tick++;
    const out: string[] = [];
    for (const [hue, n] of counts) {
      if (n > 0 && !this.map.has(hue))
        this.map.set(hue, { hue, name: nameFor(hue), born: this.tick, cells: 0, zeroFor: 0, extinct: false });
    }
    for (const l of this.map.values()) {
      if (l.extinct) continue;
      l.cells = counts.get(l.hue) ?? 0;
      l.zeroFor = l.cells > 0 ? 0 : l.zeroFor + 1;
      if (l.zeroFor >= EXTINCT_AFTER) {
        l.extinct = true;
        out.push(`The ${l.name} line has ended after ${this.tick - l.born - EXTINCT_AFTER + 1} ticks.`);
      }
    }
    return out;
  }
  top(n = 3) {
    return [...this.map.values()].filter(l => !l.extinct && l.cells > 0)
      .sort((a, b) => b.cells - a.cells).slice(0, n)
      .map(l => ({ name: l.name, cells: l.cells, age: this.tick - l.born }));
  }
}
