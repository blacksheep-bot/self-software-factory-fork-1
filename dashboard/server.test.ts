import { test, expect } from "bun:test";

test("status lists blocked tasks with age", async () => {
  const port = 39000 + Math.floor(Math.random() * 500);
  const proc = Bun.spawn(["bun", new URL("./server.ts", import.meta.url).pathname], { env: { ...process.env, PORT: String(port) }, stdout: "pipe" });
  try {
    let s: any;
    for (let i = 0; i < 50 && !s; i++) {
      s = await fetch(`http://localhost:${port}/api/status`).then((r) => r.json()).catch(() => Bun.sleep(100).then(() => undefined));
    }
    expect(s.blocked.map((b: any) => b.name)).toContain("900-bootstrap.md");
    expect(typeof s.blocked[0].ageMs).toBe("number");
  } finally {
    proc.kill();
  }
});
