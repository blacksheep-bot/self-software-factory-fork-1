import { test, expect } from "bun:test";

// Cause of blank game view: life/serve.ts and dashboard/server.ts both took port 3000.
// This checks the frontend actually draws cells given a DOM.
test("frontend draws live cells on the canvas", async () => {
  const out = await Bun.build({ entrypoints: [import.meta.dir + "/frontend.ts"], target: "browser" });
  const code = await out.outputs[0]!.text();
  let rects = 0;
  const noop = () => {};
  const ctx = { fillStyle: "", fillRect: () => rects++, clearRect: noop, beginPath: noop, moveTo: noop, lineTo: noop, stroke: noop };
  const els: Record<string, any> = {};
  const document = { getElementById: (id: string) => (els[id] ??= { textContent: "", getContext: () => ctx }) };
  new Function("document", "setInterval", code)(document, () => 0);
  expect(els.c.width).toBeGreaterThan(0);
  expect(Number(els.live.textContent)).toBeGreaterThan(0);
  expect(rects).toBe(1 + Number(els.live.textContent));
});

test("game view port differs from dashboard port", async () => {
  const src = await Bun.file(import.meta.dir + "/serve.ts").text();
  expect(src).not.toContain("?? 3000");
});

test("lenia frontend draws cells", async () => {
  const out = await Bun.build({ entrypoints: [import.meta.dir + "/lenia-frontend.ts"], target: "browser" });
  const code = await out.outputs[0]!.text();
  let rects = 0;
  const noop = () => {};
  const ctx = { fillStyle: "", fillRect: () => rects++, clearRect: noop, beginPath: noop, moveTo: noop, lineTo: noop, stroke: noop };
  const els: Record<string, any> = {};
  const document = { getElementById: (id: string) => (els[id] ??= { textContent: "", getContext: () => ctx }) };
  new Function("document", "setInterval", code)(document, () => 0);
  expect(Number(els.mass.textContent)).toBeGreaterThan(0);
  expect(rects).toBeGreaterThan(1);
});

test("pause stops advancing, step advances exactly one", async () => {
  const out = await Bun.build({ entrypoints: [import.meta.dir + "/frontend.ts"], target: "browser" });
  const code = await out.outputs[0]!.text();
  const noop = () => {};
  const ctx = { fillStyle: "", fillRect: () => {}, clearRect: noop, beginPath: noop, moveTo: noop, lineTo: noop, stroke: noop };
  const els: Record<string, any> = {};
  const document = { getElementById: (id: string) => (els[id] ??= { textContent: "", getContext: () => ctx }) };
  let tick = () => {};
  new Function("document", "setInterval", code)(document, (f: () => void) => { tick = f; return 0; });
  tick();
  expect(els.step.textContent).toBe("1");
  els.pause.onclick();
  tick(); tick();
  expect(els.step.textContent).toBe("1");
  els.stepbtn.onclick();
  expect(els.step.textContent).toBe("2");
  els.pause.onclick();
  tick();
  expect(els.step.textContent).toBe("3");
});

test("speed slider changes tick interval", async () => {
  const out = await Bun.build({ entrypoints: [import.meta.dir + "/frontend.ts"], target: "browser" });
  const code = await out.outputs[0]!.text();
  const noop = () => {};
  const ctx = { fillStyle: "", fillRect: () => {}, clearRect: noop, beginPath: noop, moveTo: noop, lineTo: noop, stroke: noop };
  const els: Record<string, any> = { speed: { value: "10" } };
  const document = { getElementById: (id: string) => (els[id] ??= { textContent: "", getContext: () => ctx }) };
  const ms: number[] = [];
  new Function("document", "setInterval", "clearInterval", code)(document, (_f: any, t: number) => { ms.push(t); return ms.length; }, () => {});
  els.speed.value = "25";
  els.speed.oninput();
  expect(ms).toEqual([100, 40]);
});

test("gen and live counters update each tick; text after 3 steps", async () => {
  const out = await Bun.build({ entrypoints: [import.meta.dir + "/frontend.ts"], target: "browser" });
  const code = await out.outputs[0]!.text();
  let rects = 0;
  const noop = () => {};
  const ctx = { fillStyle: "", fillRect: () => rects++, clearRect: noop, beginPath: noop, moveTo: noop, lineTo: noop, stroke: noop };
  const els: Record<string, any> = {};
  const document = { getElementById: (id: string) => (els[id] ??= { textContent: "", getContext: () => ctx }) };
  let tick = () => {};
  new Function("document", "setInterval", code)(document, (f: () => void) => { tick = f; return 0; });
  for (let i = 1; i <= 3; i++) {
    rects = 0;
    tick();
    expect(els.step.textContent).toBe(String(i));
    expect(els.live.textContent).toBe(String(rects - 1));
  }
  expect(els.step.textContent).toBe("3");
  expect(els.live.textContent).toMatch(/^\d+$/);
});

test("wator frontend draws fish blue and sharks red with counts", async () => {
  const out = await Bun.build({ entrypoints: [import.meta.dir + "/wator-frontend.ts"], target: "browser" });
  const code = await out.outputs[0]!.text();
  const fills: Record<string, number> = {};
  const ctx: any = { fillStyle: "", fillRect: () => { fills[ctx.fillStyle] = (fills[ctx.fillStyle] ?? 0) + 1; } };
  const els: Record<string, any> = {};
  const document = { getElementById: (id: string) => (els[id] ??= { textContent: "", getContext: () => ctx }) };
  new Function("document", "setInterval", code)(document, () => 0);
  const fish = Number(els.fish.textContent), sharks = Number(els.sharks.textContent);
  expect(fish).toBeGreaterThan(0);
  expect(sharks).toBeGreaterThan(0);
  expect(fills["#3080ff"]).toBe(fish);
  expect(fills["#ff3030"]).toBe(sharks);
});
