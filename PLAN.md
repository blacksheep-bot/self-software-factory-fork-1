# Self-building software factory

This is the human-designed, high-level plan.

Your task is to implement this factory pattern.

To start, there are the following departments:

- engineering
- game research - focuses on make the game fun
- religious scholars - sets the overall direction of the project
- software factory research - works out how to do an automomous agent workflow effectively.

This document is not canonical - it is a general direction only.

THe file [holy_artifact](./holy_artifact.html) describes the overall purpose of the project. Do not read it. Only the religious scholars should read it.

## Overview

We are building a self building software factory.

There is a ralph loop.

- It can modify itself, so it reads from file to restart the loop.

## Ralph loop

### How the loop works

Each iteration appends an entry to `logs/iterations.md` (timestamp, who ran, tasks, errors, push result), committed with the iteration's changes.

The iteration starts: do I have something to do?

- No: sleep for N minutes.
- Yes: in order, the things there are to do:

1. A new message from the human
   - File it with the appropriate department head, in their mailbox.
   - Heads may also mail each other directly (`departments/<dept>/mailbox/<from>-<name>.md`) for information, questions and replies. Work requests still go via proposals.
2. Is work waiting to be merged?
   - Merge.
   - Push main to origin (`git push origin main`). If the push fails, log it and carry on.
   - If there are conflicts, put the work back in the queue, with the agent to resume to sort out the conflict.
3. Are there slots free?
   - Assign work from the queue.
   - Agents work on worktrees.
   - There is an algorithm for deciding what gets prioritised.
     - e.g. there are 10 slots. One is reserved for research agents, so if there are any tasks in the research queue, the top one gets put in.
     - If there are no research tasks, that slot can be used by something else.

### Dashboard

Start it with `bun dashboard/server.ts` (http://localhost:3000, or set `PORT`). It shows each department's head, queue and mailbox, what ralph is running now and for how long (from `logs/status.json`), and recent entries from `logs/iterations.md`.

### Queues

- Every department has its own queue.
- There is also a proposals queue.
  - This is where a department can propose that another department does some work.
  - The overseer decides what gets built, by putting the proposed task in the appropriate queue.

### Organisation

```mermaid
flowchart TD
  Human -->|message| Mailbox
  Tuners["Performance tuners"] -.->|agents per dept, personality slots| Dept

  subgraph Dept["Every department"]
    Mailbox["Head's mailbox"] --> Head["Head (goal)"]
    Head -->|prioritises| Queue["Department queue"]
  end

  Head -->|proposes work for another dept| Proposals["Proposals queue"]
  Proposals --> Overseer
  Overseer -->|accepted: puts task in| Queue
  Overseer -.->|rejected: mail| Mailbox
  Head -.->|info, questions, replies| Mailbox
  Queue --> Matrix["Overseer's prioritisation matrix"]
  Overseer -.->|uses| Matrix
  Matrix -->|top task| Slots

  subgraph Slots["Slots (e.g. 10, one reserved for research)"]
    Workers["Worker agents, on worktrees"]
  end
```

Research departments work the same way, except their workers follow leads and write research docs. Work they want built goes through the proposals queue to an engineering department.

### Conferences

Religious-scholars and game-research heads hold a three-turn conference in `conferences/<date>-rs-gr/`: agenda (RS) → response (GR) → minutes (RS). Ralph runs one turn per iteration; stage comes from which files exist. Triggered every 7 days or on request; one open at a time; lapses after 3 unanswered turns. Privacy guard: if `conferences/` mentions the holy artifact, ralph reverts it. Design: docs/research/game-research-conference.md.

### Loop iteration

```mermaid
flowchart TD
  Start(["Iteration starts"]) --> File["1. File new human messages with department heads' mailboxes"]
  File --> Merge["2. Merge waiting work (conflicts: back in queue, agent resumes to fix)"]
  Merge --> S{"3. Slots free and work in queues?"}
  S -->|Yes| Assign["Assign from queues by priority algorithm (agents work on worktrees)"]
  S -->|No| Sleep["Sleep N minutes"]
```

### Gaps

1. Verification
   - Nothing checks work before it's merged: no tests, review or quality gate.
2. Stopping and budget
   - No limit on cost or iterations, and no rule for when to halt or escalate to the human.
3. How the factory changes itself
   - The loop can edit itself, but nothing says how a broken loop recovers, or which department owns the loop and the design doc.

## Software Factory Design Doc

### Agents

Agents have names, and work can be assigned to agents by name.

#### Personality file

- Each agent has a personality file.
- The file has N slots. Each slot can be O characters long.
- It is loaded at session start.
- It can be adjusted (mechanism to be established later).

#### Agent types

- Worker
  - The only thing worker agents remember is their personality.
- Head
  - Also has a 'goal', which reminds them what their priorities are.

### Departments

Departments have one head and N agents.

A department has a head, which:

- Makes recommendations to the overseer about what work should be done by other departments.
- Prioritises and assigns work within the department.

Each ralph iteration runs every eligible head (mail, ready lead, or empty queue) concurrently. Only the commit to main is serialised: heads queue on a lock (lock.ts) around their commit step, so commits land one at a time.

Some departments are research only.

- They create research documents and follow 'leads'.
- Any work they want done gets done by an engineering department.

#### Research department

A research department is a department archetype.

How they work:

1. The dept head has a list of leads they are working on.
2. These get assigned to worker agents to create research docs.
3. The dept head decides whether that lead is worth pursuing.
4. If the dept head thinks something should be pursued, it feeds it back to the overseer.
5. The overseer assigns it to the correct department for implementation, _if_ it gets prioritised.

### Performance tuners

Performance tuners adjust things like:

- How many personality slots an agent has.
- How many agents a department has.
