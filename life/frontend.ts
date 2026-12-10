import { intervalMs } from "./speed";
import { settleDetector } from "./settle";
import { randomGrid, step, liveCount, type Grid } from "./life";

const W = 96, H = 64, SCALE = 8;
let seed = Math.floor(Math.random() * 2 ** 31);
const canvas = document.getElementById("c") as HTMLCanvasElement;
canvas.width = W * SCALE; canvas.height = H * SCALE;
const ctx = canvas.getContext("2d")!;
const $ = (id: string) => document.getElementById(id)!;
$("seed").textContent = String(seed);

let g: Grid = randomGrid(W, H, seed);
let n = 0;
function draw() {
  ctx.fillStyle = "#111"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#6f6";
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    if (g.cells[y * W + x]) ctx.fillRect(x * SCALE, y * SCALE, SCALE - 1, SCALE - 1);
  $("step").textContent = String(n);
  $("live").textContent = String(liveCount(g));
}
draw();
let paused = false;
let settled = settleDetector(), reseeding = false;
const reseed = () => {
  seed = Math.floor(Math.random() * 2 ** 31); $("seed").textContent = String(seed);
  g = randomGrid(W, H, seed); n = 0; settled = settleDetector(); reseeding = false;
  $("banner").hidden = true; draw();
};
const advance = () => {
  if (reseeding) return;
  g = step(g); n++; draw();
  if (settled(g)) { reseeding = true; $("banner").hidden = false; setTimeout(reseed, 2000); }
};
const pauseBtn = $("pause") as HTMLButtonElement;
pauseBtn.onclick = () => { paused = !paused; pauseBtn.textContent = paused ? "resume" : "pause"; };
($("stepbtn") as HTMLButtonElement).onclick = () => advance();
const tick = () => { if (!paused) advance(); };
const speed = $("speed") as HTMLInputElement;
let timer = setInterval(tick, intervalMs(Number(speed.value)));
speed.oninput = () => {
  clearInterval(timer);
  timer = setInterval(tick, intervalMs(Number(speed.value)));
  $("rate").textContent = speed.value;
};
