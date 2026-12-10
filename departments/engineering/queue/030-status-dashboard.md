# Factory status dashboard

From head.md goal: "Add a 'dashboard' folder with an index.html that shows the current status of the factory. Eg what agents are currently working on what, how long they have been running etc."

- Create `dashboard/index.html` (served via a small `Bun.serve()` in `dashboard/server.ts`, HTML import).
- Show per department: head, queue tasks, mailbox count, and which agent/task is currently running and for how long.
- ralph.ts writes current run state (department, task, start time) to a status file (e.g. `logs/status.json`); dashboard reads it plus `logs/iterations.md` (task 020) for recent history.
- Mention how to start the dashboard in PLAN.md.
