import { test, expect } from "bun:test";

test("serve.ts serves index html at /", async () => {
  const proc = Bun.spawn(["bun", "life/serve.ts"], { env: { ...process.env, PORT: "0" }, stdout: "pipe" });
  try {
    const reader = proc.stdout.getReader();
    let out = "";
    while (!/http:\/\/\S+/.test(out)) {
      const { value, done } = await reader.read();
      if (done) break;
      out += new TextDecoder().decode(value);
    }
    const url = out.match(/http:\/\/\S+/)![0];
    const res = await fetch(url);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("<html");
  } finally {
    proc.kill();
  }
}, 15000);
