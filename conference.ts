// File-based religious-scholars × game-research conference.
// See docs/research/game-research-conference.md.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export type Stage = "agenda" | "response" | "minutes" | "closed";
export type Head = "religious-scholars" | "game-research";
export const LAPSE_TURNS = 3;
const DAY = 86_400_000;

export function stageOf(dir: string): Stage {
  if (existsSync(join(dir, "minutes.md"))) return "closed";
  if (existsSync(join(dir, "response.md"))) return "minutes";
  if (existsSync(join(dir, "agenda.md"))) return "response";
  return "agenda";
}

const dirs = (root: string) =>
  existsSync(root) ? readdirSync(root).filter((d) => /^\d{4}-\d{2}-\d{2}-rs-gr$/.test(d)).sort() : [];

export function openConference(root: string): string | null {
  const open = dirs(root).filter((d) => stageOf(join(root, d)) !== "closed");
  return open.length ? join(root, open[open.length - 1]!) : null;
}

/** Returns the dir to work on, creating a new one if triggered; null if nothing to do. */
export function currentConference(root: string, now: Date): string | null {
  const open = openConference(root);
  if (open) return open;
  const reqs = existsSync(root) ? readdirSync(root).filter((f) => /^request-.*\.md$/.test(f)) : [];
  const last = dirs(root).at(-1);
  const stale = !last || now.getTime() - Date.parse(last.slice(0, 10)) >= 7 * DAY;
  if (!reqs.length && !stale) return null;
  for (const r of reqs) rmSync(join(root, r));
  const dir = join(root, `${now.toISOString().slice(0, 10)}-rs-gr`);
  if (existsSync(join(dir, "minutes.md"))) return null; // already held today
  mkdirSync(dir, { recursive: true });
  return dir;
}

export const headFor = (s: Stage): Head | null =>
  s === "response" ? "game-research" : s === "closed" ? null : "religious-scholars";

export function promptFor(stage: Stage, dir: string): string {
  if (stage === "response")
    return `Conference turn. Read ${dir}/agenda.md and write ${dir}/response.md: answer each question, cite your research docs and leads, name fun risks or conflicts with the direction. Under 60 lines.`;
  if (stage === "agenda")
    return `Conference turn. Write ${dir}/agenda.md for game-research. **Direction**: 3–5 short principles paraphrased in your own words from holy_artifact.html — never quote it, never name or point to it. **Questions**: at most 3. Under 60 lines.`;
  return `Conference turn. Read ${dir}/agenda.md and ${dir}/response.md, then write ${dir}/minutes.md: **Decisions**, at most 5, one line each, tagged with an owner and one of lead:<dept>, proposal:<dept>, none. Do not quote or name holy_artifact.html. For lead:game-research write departments/game-research/mailbox/conference-<date>.md; for proposal:<dept> write proposals/<NNN>-religious-scholars-to-<dept>-<name>.md linking the minutes. Under 60 lines.`;
}

/** True if any file under root mentions holy_artifact. */
export function leaks(root: string): boolean {
  if (!existsSync(root)) return false;
  for (const e of readdirSync(root, { withFileTypes: true, recursive: true })) {
    if (e.isFile() && readFileSync(join(e.parentPath, e.name), "utf8").includes("holy_artifact")) return true;
  }
  return false;
}

/** Run one conference turn. `head` runs the agent; `revert` restores conferences/ on a leak. */
export async function conferenceStep(
  root: string,
  now: Date,
  head: (who: Head, prompt: string) => Promise<void>,
  revert: () => Promise<void>,
): Promise<{ stage: Stage; dir: string; leaked?: boolean; lapsed?: boolean } | null> {
  const dir = currentConference(root, now);
  if (!dir) return null;
  const stage = stageOf(dir);
  const who = headFor(stage)!;
  await head(who, promptFor(stage, dir));
  if (leaks(root)) {
    await revert();
    return { stage, dir, leaked: true };
  }
  const waiting = join(dir, ".waiting");
  if (stageOf(dir) === stage) {
    const n = (existsSync(waiting) ? Number(readFileSync(waiting, "utf8")) || 0 : 0) + 1;
    if (n >= LAPSE_TURNS) {
      writeFileSync(join(dir, "minutes.md"), "# Minutes\n\nlapsed\n");
      rmSync(waiting, { force: true });
      return { stage, dir, lapsed: true };
    }
    writeFileSync(waiting, String(n));
  } else rmSync(waiting, { force: true });
  return { stage, dir };
}
