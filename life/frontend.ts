import { intervalMs } from "./speed";
import { randomGrid, liveCount, rng, type Grid } from "./life";
import { seedHues, stepHues } from "./lineage";
import { Ring, points } from "./sparkline";

const W = 96, H = 64, SCALE = 8;
const seed = Math.floor(Math.random() * 2 ** 31);
const canvas = document.getElementById("c") as HTMLCanvasElement;
canvas.width = W * SCALE; canvas.height = H * SCALE;
const ctx = canvas.getContext("2d")!;
const $ = (id: string) => document.getElementById(id)!;
$("seed").textContent = String(seed);

let g: Grid = randomGrid(W, H, seed);
const rand = rng(seed ^ 0x9e3779b9);
let hues = seedHues(g, rand);
let n = 0;
function draw() {
  ctx.fillStyle = "#111"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    if (g.cells[y * W + x]) ctx.fillStyle = `hsl(${hues[y * W + x]!.toFixed(0)},80%,60%)`, ctx.fillRect(x * SCALE, y * SCALE, SCALE - 1, SCALE - 1);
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
const advance = () => { ({ g, hues } = stepHues(g, hues, rand)); n++; draw(); };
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
