// Factory status dashboard. Run: bun dashboard/server.ts (port 3000, or PORT).
import index from "./index.html";
import life from "../life/index.html";
import lenia from "../life/lenia.html";
import { parseEvals, metricNames } from "./evals";
import { readdir, stat } from "node:fs/promises";
import { openConference, stageOf } from "../conference";

const root = new URL("..", import.meta.url).pathname;
const list = async (p: string) =>
  (await readdir(root + p).catch(() => [] as string[])).filter((f) => !f.startsWith(".") && f !== "read");
const text = async (p: string) => {
  const f = Bun.file(root + p);
  return (await f.exists()) ? await f.text() : "";
};

async function status() {
  const departments = [];
  for (const d of (await list("departments")).sort()) {
    const head = await text(`departments/${d}/head.md`);
    departments.push({
      name: d,
      head: head.split("\n").find((l) => l.trim() && !l.startsWith("#"))?.trim() ?? "",
      queue: (await list(`departments/${d}/queue`)).filter((f) => f.endsWith(".md")).sort(),
      mailbox: (await list(`departments/${d}/mailbox`)).length,
    });
  }
  const raw = await text("logs/status.json");
  const log = await text("logs/iterations.md");
  const recent = log.split(/\n(?=## )/).slice(1).slice(-10).reverse();
  const evals = parseEvals(await text("logs/evals.jsonl"));
  return {
    evals,
    metrics: metricNames(evals),
    now: new Date().toISOString(),
    current: raw ? JSON.parse(raw) : null,
    bootstrapQueue: (await list("queue")).filter((f) => f.endsWith(".md")).sort(),
    departments,
    blocked: await Promise.all(
      (await list("blocked")).filter((f) => f.endsWith(".md")).sort().map(async (name) => ({
        name,
        ageMs: Date.now() - (await stat(root + "blocked/" + name)).mtimeMs,
      })),
    ),
    conference: ((o) => (o ? { dir: o.split("/").pop(), stage: stageOf(o) } : null))(openConference(root + "conferences")),
    recent,
  };
}

const server = Bun.serve({
  port: Number(process.env.PORT ?? 3000),
  routes: {
    "/": index,
    "/life": life,
    "/lenia": lenia,
    "/api/status": async () => Response.json(await status()),
  },
});
console.log(`Dashboard at ${server.url}`);
