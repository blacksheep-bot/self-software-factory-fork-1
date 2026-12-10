// One iteration of the factory loop. The factory may rewrite this file.
import { $ } from "bun";
import { readdir } from "node:fs/promises";

const SLEEP_MINUTES = 5;

// Top-level queue/ is the factory-bootstrap queue; each department has its own
// departments/<name>/queue/. All tasks sort together by filename, then path.
const queueDirs = ["queue"];
for (const d of (await readdir("departments").catch(() => [])).sort()) {
  queueDirs.push(`departments/${d}/queue`);
}
const tasks: { dir: string; file: string }[] = [];
for (const dir of queueDirs) {
  const files = await readdir(dir).catch(() => [] as string[]);
  for (const file of files) if (file.endsWith(".md")) tasks.push({ dir, file });
}
tasks.sort((a, b) => a.file.localeCompare(b.file) || a.dir.localeCompare(b.dir));

if (tasks.length === 0) {
  console.log(`Queue empty. Sleeping ${SLEEP_MINUTES} minutes.`);
  await Bun.sleep(SLEEP_MINUTES * 60_000);
  process.exit(0);
}

const { dir, file } = tasks[0]!;
const task = `${dir}/${file}`;
const doneDir = dir.replace(/queue$/, "done");
const body = await Bun.file(task).text();
console.log(`Working on ${task}`);

const prompt = `You are one iteration of a self-building software factory.
Read PLAN.md for the design.

Your task (${task}):

${body}

Rules:
- Do one small step, then stop.
- Add follow-up tasks as new files in queue/ (factory bootstrap) or departments/<name>/queue/ (engineering, game-research, religious-scholars, factory-research), named so they sort in order (e.g. 010-name.md). queue/900-bootstrap.md sorts last, so new tasks run first.
- You may edit ralph.ts. The next iteration runs your new version.
- Don't edit ral.
- When this task is complete, move ${task} to ${doneDir}/. If it needs more steps, leave it in place and update it.
- Commit your changes.`;

await $`claude -p ${prompt} --dangerously-skip-permissions`;

// Commit anything the agent left uncommitted.
const status = await $`git status --porcelain`.text();
if (status.trim()) {
  await $`git add -A`;
  await $`git commit -m ${`ralph: ${task}`}`;
}
