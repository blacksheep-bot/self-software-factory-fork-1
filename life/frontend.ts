import { intervalMs } from "./speed";
import { settleDetector } from "./settle";
import { dramaCamera, ease, TILE } from "./camera";
import { Ring, points } from "./sparkline";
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
const follow = $("follow") as HTMLInputElement;
let cam = dramaCamera(), camX = 0, camY = 0; // view origin in cells (eased)
const VW = W / 2, VH = H / 2, ZOOM = SCALE * 2; // follow view: half grid, 2x zoom
function draw() {
  ctx.fillStyle = "#111"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#6f6";
  if (!follow.checked) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
      if (g.cells[y * W + x]) ctx.fillRect(x * SCALE, y * SCALE, SCALE - 1, SCALE - 1);
  } else {
    for (let vy = 0; vy <= VH; vy++) for (let vx = 0; vx <= VW; vx++) {
      const x = Math.floor(camX) + vx, y = Math.floor(camY) + vy;
      if (x < W && y < H && g.cells[y * W + x])
        ctx.fillRect((x - camX) * ZOOM, (y - camY) * ZOOM, ZOOM - 1, ZOOM - 1);
    }
    // minimap
    const m = 3, mx = canvas.width - W * m - 6, my = 6;
    ctx.fillStyle = "rgba(0,0,0,.7)"; ctx.fillRect(mx, my, W * m, H * m);
    ctx.strokeStyle = "#ff6"; ctx.strokeRect(mx + camX * m, my + camY * m, VW * m, VH * m);
  }
  $("step").textContent = String(n);
  $("live").textContent = String(liveCount(g));
  hist.push(liveCount(g)); drawSpark();
}
const hist = new Ring(400);
const spark = $("spark") as HTMLCanvasElement;
spark.width = canvas.width; spark.height = 40;
const sctx = spark.getContext("2d")!;
function drawSpark() {
  sctx.clearRect(0, 0, spark.width, spark.height);
  sctx.strokeStyle = "#6f6"; sctx.beginPath();
  points(hist.values(), spark.width, spark.height, hist.cap).forEach(([x, y], i) => i ? sctx.lineTo(x, y) : sctx.moveTo(x, y));
  sctx.stroke();
}
draw();
let paused = false;
let settled = settleDetector(), reseeding = false;
const reseed = () => {
  seed = Math.floor(Math.random() * 2 ** 31); $("seed").textContent = String(seed);
  g = randomGrid(W, H, seed); n = 0; settled = settleDetector(); cam = dramaCamera(); reseeding = false;
  $("banner").hidden = true; draw();
};
const advance = () => {
  if (reseeding) return;
  g = step(g); n++;
  const t = cam.update(g), tw = Math.ceil(W / TILE);
  if (t >= 0) {
    const tx = Math.min(Math.max((t % tw) * TILE + TILE / 2 - VW / 2, 0), W - VW);
    const ty = Math.min(Math.max(Math.floor(t / tw) * TILE + TILE / 2 - VH / 2, 0), H - VH);
    camX = ease(camX, tx); camY = ease(camY, ty);
  }
  draw();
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
follow.onchange = () => draw();
