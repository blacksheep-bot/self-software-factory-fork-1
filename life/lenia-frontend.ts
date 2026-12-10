import { randomField, step, mass, type Field } from "./lenia";

const W = 96, H = 96, SCALE = 6, TICK_MS = 50;
const seed = Math.floor(Math.random() * 2 ** 31);
const canvas = document.getElementById("c") as HTMLCanvasElement;
canvas.width = W * SCALE; canvas.height = H * SCALE;
const ctx = canvas.getContext("2d")!;
const $ = (id: string) => document.getElementById(id)!;
$("seed").textContent = String(seed);

let f: Field = randomField(W, H, seed);
let n = 0;
function draw() {
  ctx.fillStyle = "#111"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < f.cells.length; i++) {
    const v = f.cells[i]!;
    if (v < 0.01) continue;
    ctx.fillStyle = `rgb(${Math.round(255 * v)},${Math.round(200 * v)},${Math.round(80 + 120 * v)})`;
    ctx.fillRect((i % W) * SCALE, Math.floor(i / W) * SCALE, SCALE, SCALE);
  }
  $("step").textContent = String(n);
  $("mass").textContent = mass(f).toFixed(1);
}
draw();
setInterval(() => { f = step(f); n++; draw(); }, TICK_MS);
