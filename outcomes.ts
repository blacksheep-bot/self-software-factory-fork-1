// Outcome log (docs/research/task-outcome-measurement.md recs 1-2).
// ralph.ts appends one line per merge to logs/outcomes.jsonl; `bun outcomes.ts`
// back-fills reverted/followup_fix from git history, no LLM.
import { $ } from "bun";

export const OUTCOMES_LOG = "logs/outcomes.jsonl";
export type Outcome = {
  time: string; task: string; branch: string; merge: string; cost: number; tests: "pass" | "fail";
  tests_added: number; files_changed: string[]; reverted?: boolean; followup_fix?: boolean;
};
export type Commit = { sha: string; subject: string; files: string[] };

export function testsAdded(nameStatus: string): number {
  return nameStatus.split("\n").filter((l) => /^A\s+\S*\.test\.ts$/.test(l.trim())).length;
}

// Later commits (after the merge) decide: a "Revert" naming the merge sha or
// task means reverted; a fix-ish commit touching the same files means followup_fix.
export function score(o: Outcome, later: Commit[], window = 10): Outcome {
  const short = o.merge.slice(0, 7);
  const reverted = later.some((c) => /revert/i.test(c.subject) && (c.subject.includes(short) || c.subject.includes(o.task) || c.subject.includes(o.branch)));
  const followup_fix = later.slice(0, window).some((c) => /\bfix/i.test(c.subject) && c.files.some((f) => o.files_changed.includes(f)));
  return { ...o, reverted, followup_fix };
}

async function laterCommits(sha: string): Promise<Commit[]> {
  const out = await $`git log --reverse --no-merges --format=%x00%H%x09%s --name-only ${sha}..HEAD`.quiet().nothrow().text();
  return out.split("\0").filter((b) => b.trim()).map((b) => {
    const [head, ...files] = b.trim().split("\n");
    const [sha, subject] = head!.split("\t");
    return { sha: sha!, subject: subject ?? "", files: files.filter(Boolean) };
  });
}

if (import.meta.main) {
  const f = Bun.file(OUTCOMES_LOG);
  if (!(await f.exists())) process.exit(0);
  const rows: Outcome[] = (await f.text()).split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const scored = await Promise.all(rows.map(async (o) => score(o, await laterCommits(o.merge))));
  await Bun.write(OUTCOMES_LOG, scored.map((o) => JSON.stringify(o)).join("\n") + "\n");
  console.log(`scored ${scored.length} outcomes`);
}

// Requeue: why a branch wasn't merged. Used in the requeue commit and the
// merged: list in logs/iterations.md.
export type RequeueReason = "verification failed" | "conflict" | "ralph.ts check failed" | "personality check failed" | "no commit" | "timeout";
export const requeueEntry = (branch: string, reason: RequeueReason) => `${branch} (requeued; reason: ${reason})`;
export const requeueCommit = (task: string, branch: string, reason: RequeueReason) => `ralph: requeue ${task} (${branch} not merged; reason: ${reason})`;
