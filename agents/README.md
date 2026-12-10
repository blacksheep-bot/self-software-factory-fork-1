# Agents

Each `agents/<name>.md` is a named worker. Its `## Personality` section holds up to 5 slots: bullet lines of at most 200 characters each (ralph truncates extras).

Departments list their agents under `## Agents` in `departments/<dept>/head.md`. A task picks its agent with a line `agent: <name>`; otherwise ralph uses the department's first agent. The personality is put at the top of the worker's prompt.
