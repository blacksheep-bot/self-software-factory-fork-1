// Opt-in sound (docs/research/sound-cues.md): event chimes + population tone.
export type Ev = "extinction" | "overtake" | "crash";
const PENTA = [0, 2, 4, 7, 9];

// Notable events from per-tick counts history (index = tick).
export function detectEvents(fish: number[], sharks: number[]): Ev[] {
  const t = fish.length - 1;
  if (t < 1) return [];
  const F = (i: number) => fish[i] ?? 0, S = (i: number) => sharks[i] ?? 0;
  const out: Ev[] = [];
  for (const g of [F, S]) if (g(t - 1) > 0 && g(t) === 0) out.push("extinction");
  if ((F(t - 1) >= S(t - 1)) !== (F(t) >= S(t))) out.push("overtake");
  if (t >= 50) {
    const P = (i: number) => F(i) + S(i);
    const a = P(t - 50), b = P(t), a1 = P(t - 51), b1 = P(t - 1);
    const crashed = (x: number, y: number) => x > 0 && y < x * 0.7;
    if (crashed(a, b) && !(t >= 51 && crashed(a1, b1))) out.push("crash");
  }
  return out;
}

// Log population -> pentatonic MIDI note in C3..C5.
export function popNote(pop: number, maxPop: number): number {
  const f = Math.max(0, Math.min(1, Math.log1p(pop) / Math.log1p(Math.max(1, maxPop))));
  const steps = Math.round(f * 10); // 2 octaves x 5 notes
  return 48 + 12 * Math.floor(steps / 5) + PENTA[steps % 5]!;
}

export class Limiter {
  private last = -Infinity;
  constructor(private gapMs: number) {}
  ok(now: number) { if (now - this.last < this.gapMs) return false; this.last = now; return true; }
}

const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
const TIMBRE: Record<Ev, [OscillatorType, number]> = { extinction: ["sine", 84], overtake: ["triangle", 79], crash: ["square", 72] };

export class Sound {
  on = false;
  private ac?: AudioContext;
  private chime = new Limiter(2000);
  private tone = new Limiter(250);
  toggle() { this.on = !this.on; if (this.on) this.ac ??= new AudioContext(); return this.on; }
  private play(type: OscillatorType, midi: number, vol: number, dur: number) {
    const ac = this.ac!, o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type; o.frequency.value = hz(midi);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
  }
  event(e: Ev, now = performance.now()) {
    if (!this.on || !this.chime.ok(now)) return;
    const [type, m] = TIMBRE[e]; this.play(type, m, 0.1, 1.2);
  }
  population(pop: number, maxPop: number, now = performance.now()) {
    if (!this.on || !this.tone.ok(now)) return;
    this.play("sine", popNote(pop, maxPop), 0.06, 0.4);
  }
}
