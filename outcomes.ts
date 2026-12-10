// Outcome log per merged task (docs/research/task-outcome-measurement.md).
import { $ } from "bun";
import { appendFile } from "node:fs/promises";

export const OUTCOMES_LOG = "logs/outcomes.jsonl";

export type Outcome = {
  time: string; task: string; branch: string; sha: string; cost: number;
  tests: "pass"; tests_added: number; files_changed: string[];
  reverted?: boolean; followup_fix?: boolean;
};

// Merged branches already passed verifyIn (bun test), so tests = "pass".
export async function logOutcome(task: string, branch: string, cost: number, cwd = process.cwd()) {
  const sha = (await $`git rev-parse HEAD`.cwd(cwd).text()).trim();
  const files = (await $`git diff --name-only ${sha}^1 ${sha}`.cwd(cwd).quiet().nothrow().text()).split("\n").filter(Boolean);
  const added = (await $`git diff --name-only --diff-filter=A ${sha}^1 ${sha}`.cwd(cwd).quiet().nothrow().text()).split("\n").filter(f => f.endsWith(".test.ts"));
  const o: Outcome = { time: new Date().toISOString(), task, branch, sha, cost, tests: "pass", tests_added: added.length, files_changed: files };
  await appendFile(`${cwd}/${OUTCOMES_LOG}`, JSON.stringify(o) + "\n").catch(() => {});
}

export type Commit = { sha: string; subject: string; files: string[] };

// No-LLM scorer. `later` = commits after each outcome's merge, oldest first.
// reverted: a later commit mentions the merge sha with "revert".
// followup_fix: one of the next `window` commits says "fix" and touches a changed non-log file.
export function score(o: Outcome, later: Commit[], window = 10): Outcome {
  const short = o.sha.slice(0, 7);
  const reverted = later.some(c => /revert/i.test(c.subject) && c.subject.includes(short));
  const touched = new Set(o.files_changed.filter(f => !f.startsWith("logs/")));
  const followup_fix = later.slice(0, window).some(c => /\bfix/i.test(c.subject) && c.files.some(f => touched.has(f)));
  return { ...o, reverted, followup_fix };
}

// Back-fill reverted/followup_fix over the whole log. Usage: bun outcomes.ts
export async function backfill(cwd = process.cwd()) {
  const f = Bun.file(`${cwd}/${OUTCOMES_LOG}`);
  if (!(await f.exists())) return;
  const rows: Outcome[] = (await f.text()).split("\n").filter(Boolean).map(l => JSON.parse(l));
  const out: Outcome[] = [];
  for (const o of rows) {
    const log = await $`git log --reverse --format=%x00%H%x01%s --name-only ${o.sha}..HEAD`.cwd(cwd).quiet().nothrow().text();
    const later = log.split("\0").filter(Boolean).map(b => {
      const [head, ...rest] = b.split("\n");
      const [sha, subject] = head!.split("\x01");
      return { sha: sha!, subject: subject ?? "", files: rest.filter(Boolean) };
    });
    out.push(score(o, later));
  }
  await Bun.write(f, out.map(o => JSON.stringify(o)).join("\n") + "\n");
}

if (import.meta.main) await backfill();
