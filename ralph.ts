import { factsSection } from "./facts";
// One iteration of the factory loop. The factory may rewrite this file.
// If `ral` stops (e.g. a bad edit here), run: git checkout ralph-good -- ralph.ts && ./ral
import { duplicateSlugs } from "./dupes";
import { $ } from "bun";
import { appendFile, readdir } from "node:fs/promises";
import { TUNER_GAP, tunerDue, tuneDue } from "./tasklog";
import { prioritise, RESEARCH_DEPTS, type DeptQueue } from "./prioritise";
import { MAX_SLOTS as DEFAULT_MAX_SLOTS, claimSlot, freeSlotId, isAlive, killIfOverdue, markWaitingMerge, readState, releaseSlot, running, setPid, taskInFlight, waitingMerge } from "./slots";
import { pickDept, pendingMail } from "./route";
import { idleRatio, headToWake } from "./idle";
import { makeLock } from "./lock";
import { conferenceStep } from "./conference";
import { OUTCOMES_LOG, testsAdded, requeueEntry, requeueCommit, type RequeueReason } from "./outcomes";
import { doneWhenWarning } from "./donewhen";

const SLEEP_MINUTES = 5;
// Performance tuners edit tuning.json (see PLAN.md "Performance tuners").
const TUNING: { maxSlots?: number; personalitySlots?: number; personalityChars?: number; agentsPerDepartment?: Record<string, number>; workerTimeoutMinutes?: number } =
  await Bun.file("tuning.json").json().catch(() => ({}));
const MAX_SLOTS = Math.min(TUNING.maxSlots ?? DEFAULT_MAX_SLOTS, DEFAULT_MAX_SLOTS);

// Kill switch: a STOP file at the repo root halts the factory. Checked first.
const STOP = "STOP";
if (await Bun.file(STOP).exists()) {
  console.log(`STOP present: ${(await Bun.file(STOP).text()).trim()}. Sleeping ${SLEEP_MINUTES} minutes.`);
  await Bun.sleep(SLEEP_MINUTES * 60_000);
  process.exit(0);
}

// Budget: every claude -p call gets a per-call cap and JSON output so its cost
// can be recorded. logs/budget.json keeps a per-day total (UTC dates). When the
// daily budget is spent, STOP is written with the reason.
const MAX_CALL_USD = 2;
const DAILY_BUDGET_USD = 200;
const CLAUDE_FLAGS = ["--max-budget-usd", String(MAX_CALL_USD), "--output-format", "json"];
const BUDGET = "logs/budget.json";
const costs: number[] = [];
function parseCost(out: string): { cost: number; result: string } {
  // The JSON result is the last line of output; be lenient if it's missing.
  for (const line of out.trim().split("\n").reverse()) {
    try {
      const j = JSON.parse(line);
      if (j && typeof j === "object" && "total_cost_usd" in j) return { cost: Number(j.total_cost_usd) || 0, result: String(j.result ?? "") };
    } catch {}
  }
  return { cost: 0, result: out };
}
async function recordCost(usd: number) {
  costs.push(usd);
  await $`mkdir -p logs`;
  const f = Bun.file(BUDGET);
  const b: Record<string, number> = (await f.exists()) ? await f.json().catch(() => ({})) : {};
  const day = new Date().toISOString().slice(0, 10);
  b[day] = Math.round(((b[day] ?? 0) + usd) * 10000) / 10000;
  await Bun.write(BUDGET, JSON.stringify(b, null, 2) + "\n");
  if (b[day] >= DAILY_BUDGET_USD && !(await Bun.file(STOP).exists())) {
    const reason = `Daily budget $${DAILY_BUDGET_USD} spent on ${day} ($${b[day].toFixed(2)}). Delete STOP to resume.`;
    await Bun.write(STOP, reason + "\n");
    console.log(reason);
  }
}
async function claudeP(prompt: string, ...extra: string[]) {
  const r = await $`claude -p ${prompt} ${extra} ${CLAUDE_FLAGS}`.nothrow();
  const { cost, result } = parseCost(r.stdout.toString());
  await recordCost(cost);
  return { exitCode: r.exitCode, result };
}

// Push main to origin after merging/committing. A failed push (e.g. remote
// ahead, no network) is logged and the loop carries on.
async function push(): Promise<string> {
  const r = await $`git push origin main`.nothrow();
  if (r.exitCode !== 0) {
    console.log(`git push failed (exit ${r.exitCode}); continuing.`);
    return `push failed (exit ${r.exitCode})`;
  }
  return "pushed";
}

// Iteration log: one entry per iteration in logs/iterations.md. The entry is
// written before the iteration's commit so it lands in that commit; the push
// result is appended afterwards and gets committed by the next iteration.
const LOG = "logs/iterations.md";
const started = new Date().toISOString();
const errors: string[] = [];
async function appendLog(text: string) {
  await $`mkdir -p logs`;
  const f = Bun.file(LOG);
  const prev = (await f.exists()) ? await f.text() : "# Iteration log\n";
  await Bun.write(LOG, prev + text);
}
async function logEntry(who: string, tasks: string) {
  const cost = costs.reduce((a, b) => a + b, 0);
  await appendLog(`\n## ${started}\n- Ran: ${who}\n- Tasks: ${tasks}\n- Cost: $${cost.toFixed(4)}\n- Errors: ${errors.length ? errors.join("; ") : "none"}\n`);
  await circuitBreaker();
}

// Circuit breaker: after FAIL_LIMIT iterations in a row with errors, write STOP
// with the last errors. logs/failures.json holds the streak and recent errors.
const FAIL_LIMIT = 3;
const FAILURES = "logs/failures.json";
async function circuitBreaker() {
  const f = Bun.file(FAILURES);
  const s: { streak: number; recent: string[][] } = (await f.exists()) ? await f.json().catch(() => ({ streak: 0, recent: [] })) : { streak: 0, recent: [] };
  if (errors.length === 0) s.streak = 0, s.recent = [];
  else s.streak++, s.recent = [...s.recent, errors].slice(-FAIL_LIMIT);
  await Bun.write(FAILURES, JSON.stringify(s, null, 2) + "\n");
  if (s.streak >= FAIL_LIMIT && !(await Bun.file(STOP).exists())) {
    const reason = `Circuit breaker: ${s.streak} iterations in a row failed. Last errors:\n${s.recent.map((e) => "- " + e.join("; ")).join("\n")}\nDelete STOP (and logs/failures.json) to resume.`;
    await Bun.write(STOP, reason + "\n");
    console.log(reason);
  }
}
async function logPush(result: string) {
  await appendLog(`- Push: ${result}\n`);
}

// Self-modification safety: before committing in the repo root, an
// uncommitted ralph.ts edit must type check and build, or it is reverted and
// the error logged. After an error-free iteration, tag ralph-good at HEAD.
async function guardRalph() {
  if (!(await $`git status --porcelain -- ralph.ts`.text()).trim()) return;
  for (const [name, cmd] of [
    ["bun check ralph.ts", $`bun check ralph.ts`],
    ["bun build ralph.ts", $`bun build ralph.ts --target=bun --outdir=/tmp/ralph-check`],
  ] as const) {
    const r = await cmd.quiet().nothrow();
    if (r.exitCode !== 0) {
      await $`git checkout HEAD -- ralph.ts`.nothrow();
      errors.push(`${name} failed, ralph.ts reverted: ${(r.stdout.toString() + r.stderr.toString()).trim().slice(-500).replace(/\n/g, " ")}`);
      return;
    }
  }
}
async function tagIfGood() {
  if (!errors.length) await $`git tag -f ralph-good`.quiet().nothrow();
}

// Current run state for the dashboard (dashboard/server.ts reads it).
const STATUS = "logs/status.json";
async function setStatus(state: { department: string; task: string; role: string } | null) {
  await $`mkdir -p logs`;
  const log = Bun.file(LOG);
  const idle_ratio = idleRatio((await log.exists()) ? await log.text() : "");
  await Bun.write(STATUS, JSON.stringify(state ? { ...state, started: new Date().toISOString(), idle_ratio } : { idle: true, since: new Date().toISOString(), idle_ratio }, null, 2) + "\n");
}

// Step 1: file new human messages from inbox/ into a department head's mailbox.
const departments = (await readdir("departments", { withFileTypes: true }).catch(() => [])).filter((e) => e.isDirectory()).map((e) => e.name).sort();
const inbox = (await readdir("inbox").catch(() => [] as string[])).filter((f) => !f.startsWith(".")).sort();
for (const msg of inbox) {
  const text = await Bun.file(`inbox/${msg}`).text();
  const routePrompt = `Route this human message to one department head. Departments: ${departments.join(", ")}.
Reply with only the department name.

Message (${msg}):
${text}`;
  const out = (await claudeP(routePrompt)).result.trim().toLowerCase();
  const dept = pickDept(out, departments);
  await $`mkdir -p departments/${dept}/mailbox && git mv -f inbox/${msg} departments/${dept}/mailbox/${msg} 2>/dev/null || mv inbox/${msg} departments/${dept}/mailbox/${msg}`.nothrow();
  console.log(`Filed inbox/${msg} -> ${dept}`);
}

// Step 1b: the overseer decides each proposal in proposals/: accept (move into
// the target department's queue) or reject (mail the proposing head).
const proposals = (await readdir("proposals").catch(() => [] as string[])).filter((f) => f.endsWith(".md")).sort();
if (proposals.length) {
  console.log(`Overseer runs (proposals: ${proposals.length})`);
  await setStatus({ department: "overseer", task: proposals.join(", "), role: "overseer" });
  const op = `You are the overseer of a self-building software factory. Read PLAN.md for the design.
Proposals waiting in proposals/: ${proposals.join(", ")}.
Proposals are named <NNN>-<from>-to-<target>-<name>.md. Departments: ${departments.join(", ")}.
For each proposal, decide:
- Accept: git mv it to departments/<target>/queue/<NNN>-<name>.md, numbered so it sorts sensibly after that queue's existing tasks.
- Reject: git rm it, and write departments/<from>/mailbox/overseer-<name>.md giving the reason.
Accept work that serves the project's direction and isn't already queued or done. Decide every proposal, then stop. Don't do the work itself.`;
  const or = await claudeP(op, "--dangerously-skip-permissions");
  if (or.exitCode !== 0) errors.push(`overseer: claude exited ${or.exitCode}`);
  await setStatus(null);
  await guardRalph();
  await logEntry("overseer", `proposals: ${proposals.join(", ")}`);
  if ((await $`git status --porcelain`.text()).trim()) {
    await $`git add -A`;
    await $`git commit -m ${"ralph: overseer decides proposals"}`;
  }
  await logPush(await push());
  await tagIfGood();
  process.exit(0);
}

// Step 2: a department head with mail, or with an empty queue, runs this
// iteration instead of a worker. Eligible heads run concurrently; only the
// commit/merge to main is serialised (mergeLock).
const notDot = (f: string) => !f.startsWith(".");
// Above 40% idle ratio, wake the head with the largest goal gap, overriding recentlyIdle.
const wake = headToWake(idleRatio((await Bun.file(LOG).exists()) ? await Bun.file(LOG).text() : ""), await Promise.all(departments.map(async (name) => {
  const lr = Bun.file(`departments/${name}/.head-last-run`);
  return { name, queued: (await readdir(`departments/${name}/queue`).catch(() => [] as string[])).filter((f) => f.endsWith(".md")).length, lastRun: (await lr.exists()) ? Number(await lr.text()) : null };
})));
const mergeLock = makeLock();
const headRuns: Promise<void>[] = [];
for (const d of departments) {
  const mail = (await readdir(`departments/${d}/mailbox`).catch(() => [] as string[])).filter((f) => notDot(f) && f !== "read");
  const queued = (await readdir(`departments/${d}/queue`).catch(() => [] as string[])).filter((f) => f.endsWith(".md"));
  const lastRun = Bun.file(`departments/${d}/.head-last-run`);
  const recentlyIdle = d !== wake && queued.length === 0 && mail.length === 0 && (await lastRun.exists()) &&
    Date.now() - Number(await lastRun.text()) < 60 * 60_000;
  // Research heads also run when an open lead's doc (its "doc: <path>" line) exists.
  let leadReady = false;
  if (RESEARCH_DEPTS.includes(d)) {
    for (const f of (await readdir(`departments/${d}/leads`).catch(() => [] as string[])).filter((f) => f.endsWith(".md") && f !== "README.md")) {
      const t = await Bun.file(`departments/${d}/leads/${f}`).text();
      const doc = t.match(/^doc:\s*(\S+)/m)?.[1];
      if (/^status:\s*open/m.test(t) && doc && (await Bun.file(doc).exists())) { leadReady = true; break; }
    }
  }
  if (mail.length === 0 && !leadReady && (queued.length > 0 || recentlyIdle)) continue;
  console.log(`Head of ${d} runs (mail: ${mail.length}, queued: ${queued.length})`);
  const headPrompt = `You are the head of the ${d} department in a self-building software factory.
Read PLAN.md for the design, and departments/${d}/head.md for your goal.

Mailbox (departments/${d}/mailbox/): ${mail.length ? mail.join(", ") : "empty"}.
Queue (departments/${d}/queue/): ${queued.length ? queued.join(", ") : "empty"}.

Do this, then stop:
- Read your mail. Move handled messages to departments/${d}/mailbox/read/.
- Prioritise your queue: add, rename (filenames sort in order, e.g. 010-name.md) or remove tasks so they serve your goal.
- If your queue is empty after that, either add 1-3 tasks that advance your goal, each ending with a "Done when: ..." line, or write departments/${d}/idle.md giving the reason there is nothing worth doing.
- If you want another department to do work, write a proposal to proposals/<NNN>-${d}-to-<dept>-<name>.md. Don't write to other departments' queues.
- To send another department's head information, a question or a reply (not a work request), write departments/<dept>/mailbox/${d}-<name>.md.
- You may update the goal in head.md only if a human message asks for it.${RESEARCH_DEPTS.includes(d) ? `
- Leads live in departments/${d}/leads/, one file each (title, status: open/pursue/drop, notes).
- For each open lead without a queued task, add a worker task to your queue: research it and write a doc under docs/research/. Record the doc path in the lead as a line "doc: docs/research/<name>.md".
- For each open lead whose doc exists in docs/research/, read it and set status to pursue or drop with a note. For pursue, also write a proposal to proposals/<NNN>-${d}-to-<dept>-<name>.md linking the doc.
- You may add new open leads that serve your goal.` : ""}
- Commit your changes.`;
  headRuns.push((async () => {
  await setStatus({ department: d, task: "head review", role: "head" });
  const hr = await claudeP(headPrompt, "--dangerously-skip-permissions");
  if (hr.exitCode !== 0) errors.push(`claude exited ${hr.exitCode}`);
  await Bun.write(lastRun, String(Date.now()));
  await mergeLock(async () => {
    await guardRalph();
    await logEntry(`head of ${d}`, `mail: ${mail.join(", ") || "none"}; queue: ${queued.join(", ") || "empty"}`);
    const st = await $`git status --porcelain`.text();
    if (st.trim()) {
      await $`git add -A`;
      await $`git commit -m ${`ralph: head of ${d}`}`.nothrow();
    }
  });
  })());
}
// Conference step: one turn of the religious-scholars × game-research conference, if one is due.
const conf = await conferenceStep("conferences", new Date(),
  async (who, prompt) => { await claudeP(`You are the head of the ${who} department. Read PLAN.md.\n${prompt}`, "--dangerously-skip-permissions"); },
  async () => { await $`git checkout -- conferences/`.nothrow(); await $`git clean -fdq conferences/`.nothrow(); });
if (conf) {
  await mergeLock(async () => {
    await logEntry("conference", `${conf.dir}: ${conf.stage}${conf.leaked ? " (leak reverted)" : ""}${conf.lapsed ? " (lapsed)" : ""}`);
    if ((await $`git status --porcelain conferences/`.text()).trim()) {
      await $`git add conferences/`;
      await $`git commit -m ${`ralph: conference ${conf.stage}`}`.nothrow();
    }
  });
}
if (headRuns.length) {
  await Promise.all(headRuns);
  await setStatus(null);
  await logPush(await push());
  await tagIfGood();
  process.exit(0);
}

// Top-level queue/ is the factory-bootstrap queue; each department has its own
// departments/<name>/queue/. All tasks sort together by filename, then path.
const queueDirs = ["queue"];
for (const d of departments) {
  queueDirs.push(`departments/${d}/queue`);
}
const tasks: { dir: string; file: string }[] = [];
for (const dir of queueDirs) {
  const files = await readdir(dir).catch(() => [] as string[]);
  for (const file of files) if (file.endsWith(".md")) tasks.push({ dir, file });
}
tasks.sort((a, b) => a.file.localeCompare(b.file) || a.dir.localeCompare(b.dir));
for (const [slug, paths] of duplicateSlugs(tasks)) console.warn(`Duplicate task slug ${slug}: ${paths.join(", ")}`);

// With slots still running, carry on so finished ones get reaped.
if (tasks.length === 0 && running(await readState()).length === 0) {
  console.log(`Queue empty. Sleeping ${SLEEP_MINUTES} minutes.`);
  await logEntry("none", "queue empty; slept");
  await Bun.sleep(SLEEP_MINUTES * 60_000);
  process.exit(0);
}

// Step 3: worker slots. Up to MAX_SLOTS workers run concurrently, each in its
// own worktree (see slots.ts). Ralph doesn't block on them: each iteration
// reaps finished slots (verify + commit in the worktree, mark waiting-merge),
// then starts workers in free slots. Merging is below.
const verifyIn = async (cwd: string, base: string): Promise<string | null> => {
  const checks: { name: string; run: () => Promise<{ exitCode: number; stdout: Buffer; stderr: Buffer }> }[] = [
    { name: "bun check", run: () => $`bun check`.cwd(cwd).quiet().nothrow() },
  ];
  const tests = (await $`git ls-files '*.test.ts' '*.test.tsx'`.cwd(cwd).text()).trim();
  if (tests) checks.push({ name: "bun test", run: () => $`bun test`.cwd(cwd).quiet().nothrow() });
  const changed = (await $`git diff --name-only ${base} HEAD`.cwd(cwd).text()).split("\n");
  if (changed.includes("ralph.ts")) {
    checks.push({ name: "bun build ralph.ts", run: () => $`bun build ralph.ts --target=bun --outdir=/tmp/ralph-gate-build`.cwd(cwd).quiet().nothrow() });
  }
  for (const c of checks) {
    const r = await c.run();
    if (r.exitCode !== 0) {
      const out = (r.stdout.toString() + r.stderr.toString()).trim().slice(-4000);
      return `${c.name} failed (exit ${r.exitCode}):\n\n${out}`;
    }
  }
  return null;
};
const commitIn = async (cwd: string, msg: string) => {
  if ((await $`git status --porcelain`.cwd(cwd).text()).trim()) {
    await $`git add -A`.cwd(cwd);
    await $`git commit -m ${msg}`.cwd(cwd).nothrow();
  }
};

// Per-task log: one JSON line per reaped slot. Tuners are gated on it.
const TASKS_LOG = "logs/tasks.jsonl";
const taskLog: { task: string; agent?: string }[] = (await Bun.file(TASKS_LOG).exists())
  ? (await Bun.file(TASKS_LOG).text()).split("\n").filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } })
  : [];

// Reap: running slots whose agent has exited get verified and committed.
const reaped: string[] = [];
for (const s of running(await readState())) {
  // Hung worker: kill past tuning.json workerTimeoutMinutes; requeued as "timeout".
  const timedOut = killIfOverdue(s, (TUNING.workerTimeoutMinutes ?? 0) * 60_000);
  if (timedOut) { console.warn(`slot ${s.id}: worker timed out on ${s.task}`); await Bun.sleep(1000); }
  else if (isAlive(s.pid)) continue;
  // The worker's JSON result (with total_cost_usd) ends its slot log.
  const slotLog = Bun.file(`${process.cwd()}/logs/slots/slot-${s.id}.log`);
  const slotCost = (await slotLog.exists()) ? parseCost(await slotLog.text()).cost : 0;
  await recordCost(slotCost);
  await commitIn(s.worktree, `ralph: ${s.task}`);
  const base = (await $`git merge-base main HEAD`.cwd(s.worktree).text()).trim();
  await $`git rm -q --ignore-unmatch .verify-failed && rm -f .verify-failed`.cwd(s.worktree).quiet().nothrow();
  const failure = timedOut ? `timeout: worker exceeded ${TUNING.workerTimeoutMinutes} minutes and was killed` : await verifyIn(s.worktree, base);
  if (failure) {
    // Record the errors on the task in the slot branch; the merge step (060)
    // decides what to do with failed branches.
    const tf = `${s.worktree}/${s.task}`;
    const prev = (await Bun.file(tf).exists()) ? await Bun.file(tf).text() : "";
    await Bun.write(`${s.worktree}/.verify-failed`, failure + "\n");
    if (prev) await Bun.write(tf, `${prev}\n\n## Verification failed (${started})\n\n\`\`\`\n${failure}\n\`\`\`\n`);
    await commitIn(s.worktree, `ralph: verification failed for ${s.task}`);
    errors.push(`slot ${s.id}: verification failed for ${s.task}`);
  }
  else await commitIn(s.worktree, `ralph: clear stale verification failure for ${s.task}`);
  await markWaitingMerge(s.id);
  const dept = s.task.match(/^departments\/([^/]+)\//)?.[1];
  const agent = await pickAgent(await Bun.file(s.task).text().catch(() => ""), dept);
  const entry = { time: new Date().toISOString(), task: s.task, agent, cost: slotCost, outcome: failure ? "verification failed" : "ok" };
  taskLog.push(entry);
  await appendFile(TASKS_LOG, JSON.stringify(entry) + "\n").catch(() => {});
  // Tune trigger: after TUNE_K tasks, queue a tuner task for the agent (one pending max).
  if (agent && dept && !s.task.includes("-tune-") && tuneDue(taskLog, agent)) {
    const tf = `departments/${dept}/queue/050-tune-${agent}.md`;
    if (!(await Bun.file(tf).exists())) {
      await Bun.write(tf, `# Tune ${agent}\n\nagent: ${dept}-performance-tuner\n\nReview ${agent}'s last tasks (logs/tasks.jsonl) and apply at most one slot change to agents/${agent}.md per docs/research/personality-mutation.md, with a history entry in agents/${agent}.history.md. No change is a valid outcome; still add a history entry.\n`);
      await $`git add ${tf} && git commit -q -m ${`ralph: queue tune task for ${agent}`} -- ${tf}`.quiet().nothrow();
    }
  }
  reaped.push(`slot ${s.id} ${s.task} (${failure ? "verification failed" : "ok"})`);
  console.log(`Slot ${s.id} finished ${s.task}${failure ? " (verification failed)" : ""}; waiting to merge.`);
}

// Merge: waiting slots are merged into main (ralph runs on main in the repo
// root). A branch that failed verification, or that conflicts, isn't merged:
// the task stays/returns to its queue with a note naming the branch to resume,
// the slot is freed and the branch kept.
const merged: string[] = [];
const noteOnTask = async (task: string, note: string) => {
  const f = Bun.file(task);
  const prev = (await f.exists()) ? await f.text() : `# ${task}\n`;
  await Bun.write(task, `${prev.trimEnd()}\n\n${note}\n`);
};
for (const s of waitingMerge(await readState())) {
  let reason: RequeueReason = "conflict";
  if ((await $`git status --porcelain`.text()).trim()) {
    await $`git add -A`;
    await $`git commit -m ${"ralph: pre-merge"}`.nothrow();
  }
  const failed = await Bun.file(`${s.worktree}/.verify-failed`).exists();
  if (failed) {
    await noteOnTask(s.task, `## Not merged: verification failed (${started})\n\nResume branch \`${s.branch}\` (see .verify-failed and the notes on this task there), fix it, then finish the task.`);
    reason = (await Bun.file(`${s.worktree}/.verify-failed`).text()).startsWith("timeout:") ? "timeout" : "verification failed";
    merged.push(requeueEntry(s.branch, reason));
  } else {
    const r = await $`git merge --no-ff --no-edit ${s.branch}`.quiet().nothrow();
    // Self-repair: a merge must not leave main with a ralph.ts that fails
    // to type check (guardRalph only covers uncommitted edits); undo it.
    // Personality gate (docs/research/personality-mutation.md): agents/*.md
    // changes must pass `bun personality.ts` against pre-merge main.
    const ralphOk = r.exitCode === 0 && (await $`bun check ralph.ts`.quiet().nothrow()).exitCode === 0;
    const persona = ralphOk ? await $`bun personality.ts HEAD~1`.quiet().nothrow() : null;
    const ok = ralphOk && persona!.exitCode === 0;
    if (r.exitCode === 0 && !ok) {
      await $`git reset --hard HEAD~1`.quiet().nothrow();
      const why = ralphOk ? `personality check failed: ${persona!.stderr.toString().trim()}` : "ralph.ts failed bun check";
      errors.push(`merged ${why}: ${s.branch} merge undone`);
      await noteOnTask(s.task, `## Not merged: ${why} (${started})\n\nResume branch \`${s.branch}\`, make \`bun check ralph.ts\` and \`bun personality.ts main\` pass on main+branch, then finish the task.`);
      reason = ralphOk ? "personality check failed" : "ralph.ts check failed";
      merged.push(requeueEntry(s.branch, reason));
    } else if (r.exitCode === 0) {
      merged.push(`${s.branch} (merged)`);
      // Outcome log: verification passed (incl. bun test) to get here.
      const sha = (await $`git rev-parse HEAD`.text()).trim();
      const ns = await $`git diff --name-status HEAD~1 HEAD`.quiet().nothrow().text();
      const cost = (await Bun.file(TASKS_LOG).text().catch(() => "")).split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return {}; } }).reverse().find((e) => e.task === s.task)?.cost ?? 0;
      await appendFile(OUTCOMES_LOG, JSON.stringify({ time: new Date().toISOString(), task: s.task, branch: s.branch, merge: sha, cost, tests: "pass", tests_added: testsAdded(ns), files_changed: ns.split("\n").filter(Boolean).map((l) => l.split("\t").pop()) }) + "\n").catch(() => {});
      await releaseSlot(s.id);
      await $`git branch -D ${s.branch}`.quiet().nothrow();
      continue;
    } else {
      await $`git merge --abort`.quiet().nothrow();
      errors.push(`merge conflict: ${s.branch}`);
      await noteOnTask(s.task, `## Merge conflict (${started})\n\nBranch \`${s.branch}\` conflicts with main. Resume it: \`git merge main\` in that branch, resolve the conflicts, then finish the task.`);
      merged.push(requeueEntry(s.branch, reason));
    }
  }
  await releaseSlot(s.id);
  await $`git add -A`;
  await $`git commit -m ${requeueCommit(s.task, s.branch, reason)}`.nothrow();
}
if (merged.length) await logPush(await push());

// Named agents: agents/<name>.md has up to PERSONALITY_SLOTS bullet lines
// under "## Personality", each cut to PERSONALITY_CHARS. A task names its
// agent with "agent: <name>"; else the department's first listed agent.
const PERSONALITY_SLOTS = TUNING.personalitySlots ?? 5;
const PERSONALITY_CHARS = TUNING.personalityChars ?? 200;
async function pickAgent(body: string, dept: string | undefined) {
  const named = body.match(/^agent:\s*([\w-]+)/m)?.[1];
  if (named) return named;
  if (!dept) return undefined;
  const head = await Bun.file(`departments/${dept}/head.md`).text().catch(() => "");
  return head.split(/^## Agents\s*$/m)[1]?.match(/^- ([\w-]+)/m)?.[1];
}
const personality = async (name: string | undefined) => {
  if (!name) return "";
  const text = await Bun.file(`agents/${name}.md`).text().catch(() => "");
  const section = text.split(/^## Personality\s*$/m)[1]?.split(/^## /m)[0] ?? "";
  const slots = section.split("\n").filter((l) => l.startsWith("- ")).slice(0, PERSONALITY_SLOTS).map((l) => l.slice(0, PERSONALITY_CHARS + 2));
  return slots.length ? `You are ${name}.\n${slots.join("\n")}\n\n` : `You are ${name}.\n\n`;
};

// Claim: start workers for the next queued tasks not already in a slot.
const workerPrompt = async (dir: string, file: string) => {
  const task = `${dir}/${file}`;
  const doneDir = dir.replace(/queue$/, "done");
  const body = await Bun.file(task).text();
  let mailboxNote = "";
  const deptMatch = dir.match(/^departments\/([^/]+)\/queue$/);
  if (deptMatch) {
    const mb = `departments/${deptMatch[1]}/mailbox`;
    const msgs = pendingMail(await readdir(mb).catch(() => [] as string[]));
    if (msgs.length) mailboxNote = `\n\nYour department's mailbox (${mb}/) has human messages: ${msgs.join(", ")}. Read them; once handled, move them to ${mb}/read/.`;
  }
  const persona = await personality(await pickAgent(body, deptMatch?.[1]));
  return `${persona}You are one iteration of a self-building software factory.
Read PLAN.md for the design.${await factsSection()}

Your task (${task}):

${body}${mailboxNote}

Rules:
- Do one small step, then stop.
- Add follow-up tasks as new files in queue/ (factory bootstrap) or departments/<name>/queue/ (engineering, game-research, religious-scholars, factory-research), named so they sort in order (e.g. 010-name.md). queue/900-bootstrap.md sorts last, so new tasks run first.
- You may edit ralph.ts. The next iteration runs your new version.
- Don't edit ral.
- When this task is complete, move ${task} to ${doneDir}/. If it needs more steps, leave it in place and update it.
- If you discovered something a future iteration would need, add one line to docs/FACTS.md (max 40 lines).
- Commit your changes.`;
};

// Per-task retry limit: logs/attempts.json counts how many workers each task
// has had. A task still queued after MAX_ATTEMPTS is moved to a sibling
// blocked/ dir and a note goes to outbox/ for the human. Delete the task's
// entry in attempts.json (and move it back) to retry.
const MAX_ATTEMPTS = 3;
const ATTEMPTS = "logs/attempts.json";
const attempts: Record<string, number> = (await Bun.file(ATTEMPTS).exists()) ? await Bun.file(ATTEMPTS).json().catch(() => ({})) : {};
const blocked: string[] = [];

// Eligible tasks: still queued, not in a slot, not blocked (blocking happens here).
const eligible: { dir: string; file: string }[] = [];
for (const { dir, file } of tasks) {
  const task = `${dir}/${file}`;
  if (!(await Bun.file(task).exists())) continue; // moved to done by a merge this iteration
  const state = await readState();
  if (taskInFlight(state, task)) continue;
  if (file.endsWith("-performance-tuner.md") && !tunerDue(taskLog)) { console.log(`Skip ${task}: fewer than ${TUNER_GAP} iterations since last tuner.`); continue; }
  if ((attempts[task] ?? 0) >= MAX_ATTEMPTS) {
    const blockedDir = dir.replace(/queue$/, "blocked");
    await $`mkdir -p ${blockedDir} outbox`;
    await $`git mv ${task} ${blockedDir}/${file}`.quiet().nothrow();
    await Bun.write(`outbox/blocked-${file}`, `# Blocked: ${task}

${attempts[task]} attempts without finishing; moved to ${blockedDir}/${file}.
Read the notes on the task, then move it back to ${dir}/ and remove its entry from ${ATTEMPTS} to retry.
`);
    blocked.push(task);
    console.log(`Blocked ${task} after ${attempts[task]} attempts.`);
    continue;
  }
  eligible.push({ dir, file });
}

// Pick tasks for free slots with the prioritisation matrix (prioritise.ts).
const deptOf = (dir: string) => dir.match(/^departments\/([^/]+)\/queue$/)?.[1] ?? "bootstrap";
const queues: DeptQueue[] = [];
for (const t of eligible) {
  const dept = deptOf(t.dir);
  let q = queues.find((x) => x.dept === dept);
  if (!q) queues.push(q = { dept, research: RESEARCH_DEPTS.includes(dept), tasks: [] });
  q.tasks.push(`${t.dir}/${t.file}`);
}
const preState = await readState();
const researchRunning = preState.slots.some((s) => RESEARCH_DEPTS.some((d) => s.task.startsWith(`departments/${d}/`)));
const picked = prioritise(queues, MAX_SLOTS - preState.slots.length, researchRunning);

// tuning.json agentsPerDepartment caps concurrent workers per department.
const deptCount: Record<string, number> = {};
for (const s of preState.slots) { const d = deptOf(s.task.slice(0, s.task.lastIndexOf("/"))); deptCount[d] = (deptCount[d] ?? 0) + 1; }

const started_: string[] = [];
for (const task of picked) {
  const i = task.lastIndexOf("/");
  const dir = task.slice(0, i), file = task.slice(i + 1);
  const dept = deptOf(dir), cap = TUNING.agentsPerDepartment?.[dept];
  if (cap !== undefined && (deptCount[dept] ?? 0) >= cap) continue;
  deptCount[dept] = (deptCount[dept] ?? 0) + 1;
  if (await Bun.file(STOP).exists()) break; // budget spent while reaping
  if (freeSlotId(await readState(), MAX_SLOTS) === null) break;
  const slot = await claimSlot(task);
  if (!slot) continue;
  const dwWarn = doneWhenWarning(task, await Bun.file(task).text().catch(() => ""));
  if (dwWarn) console.warn(dwWarn);
  const prompt = await workerPrompt(dir, file);
  await $`mkdir -p logs/slots`;
  const out = Bun.file(`${process.cwd()}/logs/slots/slot-${slot.id}.log`);
  const proc = Bun.spawn(["claude", "-p", prompt, "--dangerously-skip-permissions", ...CLAUDE_FLAGS], {
    cwd: slot.worktree, stdin: "ignore", stdout: out, stderr: out,
  });
  proc.unref();
  await setPid(slot.id, proc.pid);
  attempts[task] = (attempts[task] ?? 0) + 1;
  await $`mkdir -p logs`;
  await Bun.write(ATTEMPTS, JSON.stringify(attempts, null, 2) + "\n");
  started_.push(`slot ${slot.id} ${task}`);
  console.log(`Slot ${slot.id}: started ${task} (pid ${proc.pid}) in ${slot.worktree}`);
}

const final = await readState();
await Bun.write(STATUS, JSON.stringify({ slots: final.slots, at: new Date().toISOString() }, null, 2) + "\n");
await guardRalph();
await logEntry("workers", `reaped: ${reaped.join(", ") || "none"}; merged: ${merged.join(", ") || "none"}; started: ${started_.join(", ") || "none"}; blocked: ${blocked.join(", ") || "none"}; running: ${running(final).length}; waiting-merge: ${waitingMerge(final).length}`);
if ((await $`git status --porcelain`.text()).trim()) {
  await $`git add -A`;
  await $`git commit -m ${"ralph: slots"}`;
}
await logPush(await push());
await tagIfGood();
// Nothing new to start: wait a bit so the loop doesn't spin while workers run.
if (!started_.length && !reaped.length) await Bun.sleep(60_000);
