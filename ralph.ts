// One iteration of the factory loop. The factory may rewrite this file.
import { $ } from "bun";
import { readdir } from "node:fs/promises";

const SLEEP_MINUTES = 5;

const tasks = (await readdir("queue")).filter((f) => f.endsWith(".md")).sort();

if (tasks.length === 0) {
  console.log(`Queue empty. Sleeping ${SLEEP_MINUTES} minutes.`);
  await Bun.sleep(SLEEP_MINUTES * 60_000);
  process.exit(0);
}

const task = tasks[0]!;
const body = await Bun.file(`queue/${task}`).text();
console.log(`Working on ${task}`);

const prompt = `You are one iteration of a self-building software factory.
Read PLAN.md for the design.

Your task (queue/${task}):

${body}

Rules:
- Do one small step, then stop.
- Add follow-up tasks as new files in queue/, named so they sort in order (e.g. 010-name.md). queue/900-bootstrap.md sorts last, so new tasks run first.
- You may edit ralph.ts. The next iteration runs your new version.
- Don't edit ral.
- When this task is complete, move queue/${task} to done/. If it needs more steps, leave it in queue/ and update it.
- Commit your changes.`;

await $`claude -p ${prompt} --dangerously-skip-permissions`;

// Commit anything the agent left uncommitted.
const status = await $`git status --porcelain`.text();
if (status.trim()) {
  await $`git add -A`;
  await $`git commit -m ${`ralph: ${task}`}`;
}
