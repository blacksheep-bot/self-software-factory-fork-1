import { test, expect } from "bun:test";

// Load what the server actually ships, run it in a fake DOM, check cells live after ticks.
async function servedJs(port: number, path: string) {
  const html = await (await fetch(`http://localhost:${port}${path}`)).text();
  const src = html.match(/<script[^>]*src="([^"]+)"/)![1];
  const res = await fetch(`http://localhost:${port}${src}`);
  expect(res.status).toBe(200);
  return res.text();
}
function run(code: string) {
  let rects = 0;
  const noop = () => {};
  const ctx = { fillStyle: "", fillRect: () => rects++, clearRect: noop, beginPath: noop, moveTo: noop, lineTo: noop, stroke: noop };
  const els: Record<string, any> = {};
  const document = { getElementById: (id: string) => (els[id] ??= { textContent: "", getContext: () => ctx }) };
  const ticks: (() => void)[] = [];
  const errors: unknown[] = [];
  try { new Function("document", "setInterval", code)(document, (f: () => void) => (ticks.push(f), 0)); }
  catch (e) { errors.push(e); }
  for (let i = 0; i < 5; i++) ticks.forEach(t => t());
  return { els, errors, rects: () => rects };
}

test("served / and /lenia bundles run and animate", async () => {
  const port = 3000 + Math.floor(Math.random() * 1000) + 4000;
  const p = Bun.spawn(["bun", import.meta.dir + "/serve.ts"], { env: { ...process.env, PORT: String(port) }, stdout: "pipe" });
  try {
    await p.stdout.getReader().read(); // wait for listening line
    const life = run(await servedJs(port, "/"));
    expect(life.errors).toEqual([]);
    expect(life.els.step.textContent).toBe("5");
    expect(Number(life.els.live.textContent)).toBeGreaterThan(0);
    const lenia = run(await servedJs(port, "/lenia"));
    expect(lenia.errors).toEqual([]);
    expect(Number(lenia.els.mass.textContent)).toBeGreaterThan(0);
  } finally { p.kill(); }
}, 30000);
