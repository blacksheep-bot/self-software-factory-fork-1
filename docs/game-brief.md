# Game brief

Source: `holy_artifact.html` (the human's conversation). Quotes are the human's words, lightly trimmed of filler.

## Genre

A zero-player game: a simulation the human watches, not plays. It's built by an agent workflow over many iterations, tier by tier, against a fitness function.

> "trying to get an agentic workflow to build a zero play game"

> "interesting enough to watch the evolution of the game."

## Viewer

One human watching the simulation. They don't control it.

> "I don't want to like kind of be able to control the game. It should always be random whether one or the other happens"

Allowed (playback only; never change world state):

- pause/play and single-step
- speed (tick rate only; same world history at any speed)
- zoom/pan
- diagnostic overlays, such as population graphs

Not allowed: click-to-toggle cells, picking seed patterns, painting the grid, manual reseeding. Seeds come from the simulation (random, or logged for replay).

## Core idea

### Start from Conway's Game of Life

Tier 1 is Conway's Game of Life. Tier 1.5 is a "linear" variant: cells hold a magnitude, not just alive or dead.

> "Is there a version of Conway's law where rather than it being binary, it is by magnitude?"

> "tier 1.5, that should be the linear thing because that's definitely something we want."

### Grow tier by tier

Then the game adds, in roughly this order:

- multiple species (predator/prey, or competing species)
- terrain (e.g. grassy vs stony; organisms only live on grass)
- objects on tiles: "mines or smelters or whatever it is", railways, cities
- logistics: "bring multiple resources together into one place to then process them into something … multiple layers of those resource networks"
- a tech tree: "We are starting at stone age and we'll go up to some ultra future dyson sphere type tier … about the same level of complexity that factorio has for each era"

### Rise and fall, never samey

> "we definitely want some rise and fall … one of the problem with these zero player games often is that they end up kind of converging on a kind of samey, very samey kind of experience every time, and that's not interesting."

### Perceived state, not ground truth

Civilisations act on what they perceive, not the true world state. The viewer can see one civilisation deceive another.

> "you've got perceived world state versus actual world state."

> "for the person viewing the simulation, they can see one of the civilizations trick the other. That would be a fun thing to watch."

### Nature reclaims the land

> "I like kind of nature takeover … nature is an organism."

Objects decay when there's no population around to keep them up.

### Economic laws only in the fitness section

Economic laws such as the tragedy of the commons (overfishing) may show up, but the game must not force them. Name them only in the fitness-function part of the spec.

> "we can actually name the law and put it into the spec. But only in the part that is about measuring the fitness function."
