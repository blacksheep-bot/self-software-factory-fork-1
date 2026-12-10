# Research leads flow

Research departments (game-research, factory-research) need leads, per PLAN.md "Research department".

- Add `departments/<research-dept>/leads/` holding one file per lead (title, status: open/pursue/drop, notes).
- Teach the research head prompt in ralph.ts to: turn open leads into worker tasks in its queue (worker writes a doc under `docs/research/`), then mark each lead pursue or drop. Pursued leads become a file in `proposals/` for the overseer.
- Keep it minimal; add a follow-up task for anything left.
