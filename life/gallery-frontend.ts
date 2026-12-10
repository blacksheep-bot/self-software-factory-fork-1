import { pickSeeds, runSeed, type Thumb } from "./gallery";
import { FISH, SHARK } from "./wator";

const SIZE = 120, PX = 1, TICKS = 300;
const g = document.getElementById("g")!;
setTimeout(() => {
  const thumbs = pickSeeds(() => Math.floor(Math.random() * 2 ** 31), 9, TICKS, SIZE, 20, s => runSeed(s, TICKS, SIZE)) as Thumb[];
  g.textContent = "";
  for (const t of thumbs) {
    const a = document.createElement("a");
    a.href = `/wator?seed=${t.seed}`;
    const c = document.createElement("canvas");
    c.width = SIZE * PX; c.height = SIZE * PX;
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(SIZE, SIZE);
    t.world.kind.forEach((k, i) => {
      const [r, gg, b] = k === FISH ? [48, 128, 255] : k === SHARK ? [255, 48, 48] : [17, 17, 17];
      img.data.set([r, gg, b, 255], i * 4);
    });
    ctx.putImageData(img, 0, 0);
    const sp = document.createElement("canvas");
    sp.width = SIZE; sp.height = 30;
    const sx = sp.getContext("2d")!;
    const max = Math.max(...t.fish, ...t.sharks, 1);
    for (const [xs, col] of [[t.fish, "#3080ff"], [t.sharks, "#ff3030"]] as const) {
      sx.strokeStyle = col; sx.beginPath();
      xs.forEach((v, i) => sx.lineTo((i / xs.length) * SIZE, 30 - (v / max) * 29));
      sx.stroke();
    }
    const cap = document.createElement("div");
    cap.textContent = `seed ${t.seed}`;
    a.append(c, sp, cap);
    g.append(a);
  }
}, 0);
