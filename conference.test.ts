import { test, expect } from "bun:test";
import { mkdtempSync, writeFileSync, existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { conferenceStep, promptFor, currentConference } from "./conference";

const now = new Date("2026-12-10T12:00:00Z");
const tmp = () => mkdtempSync(join(tmpdir(), "conf-"));
const stub = (body: (who: string) => string) => async (who: string, prompt: string) => {
  const file = prompt.match(/write (\S+\.md)/i)![1]!;
  writeFileSync(file, body(who));
};

test("full agenda → response → minutes cycle", async () => {
  const root = tmp();
  const seen: string[] = [];
  const head = async (who: any, p: string) => { seen.push(who); await stub(() => "ok")(who, p); };
  const nop = async () => {};
  expect((await conferenceStep(root, now, head, nop))!.stage).toBe("agenda");
  expect((await conferenceStep(root, now, head, nop))!.stage).toBe("response");
  const r = await conferenceStep(root, now, head, nop);
  expect(r!.stage).toBe("minutes");
  expect(existsSync(join(r!.dir, "minutes.md"))).toBe(true);
  expect(seen).toEqual(["religious-scholars", "game-research", "religious-scholars"]);
  expect(await conferenceStep(root, now, head, nop)).toBeNull(); // closed, <7 days
});

test("game-research prompt never mentions holy_artifact", () => {
  expect(promptFor("response", "c/x")).not.toContain("holy_artifact");
});

test("privacy guard reverts on leak", async () => {
  const root = tmp();
  let reverted = false;
  const r = await conferenceStep(root, now, stub(() => "see holy_artifact.html"), async () => {
    reverted = true;
    rmSync(join(root, "2026-12-10-rs-gr", "agenda.md"));
  });
  expect(r!.leaked).toBe(true);
  expect(reverted).toBe(true);
});

test("lapses after 3 unanswered turns", async () => {
  const root = tmp();
  const nop = async () => {};
  let r;
  for (let i = 0; i < 3; i++) r = await conferenceStep(root, now, nop, nop);
  expect(r!.lapsed).toBe(true);
  expect(readFileSync(join(r!.dir, "minutes.md"), "utf8")).toContain("lapsed");
});

test("request file triggers a new conference within 7 days", () => {
  const root = tmp();
  const d = currentConference(root, now)!;
  writeFileSync(join(d, "minutes.md"), "x");
  expect(currentConference(root, new Date("2026-12-12"))).toBeNull();
  writeFileSync(join(root, "request-game-research.md"), "pls");
  expect(currentConference(root, new Date("2026-12-12"))).toContain("2026-12-12-rs-gr");
  expect(existsSync(join(root, "request-game-research.md"))).toBe(false);
});
