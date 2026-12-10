import { Sound, detectEvents } from "./sound";
import { seedWorld, step, counts, riverFords, ridgesPasses, FISH, SHARK, WALL } from "./wator";

const W = 120, H = 120, SCALE = 5, TICK_MS = 50;
const qs = new URLSearchParams(globalThis.location?.search ?? "");
const seed = Number(qs.get("seed")) || Math.floor(Math.random() * 2 ** 31);
const canvas = document.getElementById("c") as HTMLCanvasElement;
canvas.width = W * SCALE; canvas.height = H * SCALE;
const ctx = canvas.getContext("2d")!;
const $ = (id: string) => document.getElementById(id)!;
$("seed").textContent = String(seed);

const wd = seedWorld(W, H, seed);
if (qs.get("terrain") === "river") riverFords(wd, seed); // opt-in: /wator?terrain=river
if (qs.get("terrain") === "ridges") ridgesPasses(wd); // opt-in: /wator?terrain=ridges
const snd = new Sound(), fishH: number[] = [], sharkH: number[] = [];
$("sound").onclick = () => { $("sound").textContent = `sound: ${snd.toggle() ? "on" : "off"}`; };
function draw() {
  ctx.fillStyle = "#111"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < wd.kind.length; i++) {
    const k = wd.kind[i];
    if (!k) continue;
    ctx.fillStyle = k === FISH ? "#3080ff" : k === SHARK ? "#ff3030" : "#2a4a2a";
    ctx.fillRect((i % W) * SCALE, Math.floor(i / W) * SCALE, SCALE, SCALE);
  }
  const c = counts(wd);
  $("step").textContent = String(wd.tick);
  $("fish").textContent = String(c.fish);
  $("sharks").textContent = String(c.sharks);
  fishH.push(c.fish); sharkH.push(c.sharks);
  if (fishH.length > 60) { fishH.shift(); sharkH.shift(); }
  for (const e of detectEvents(fishH, sharkH)) snd.event(e);
  snd.population(c.fish + c.sharks, W * H);
}
draw();
setInterval(() => { step(wd); draw(); }, TICK_MS);
