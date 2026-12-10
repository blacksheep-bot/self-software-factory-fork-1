# Tier roadmap and fitness approach

Source: `holy_artifact.html`. Quotes are the human's words, lightly trimmed of filler. Where the human only agreed to Claude's proposal, that's marked.

## Tiers, in the human's order

1. **Conway's Game of Life.**
   > "If we were to take just Conway's law … it kind of ends up being an equilibrium … if you were scoring on rise and fall right at the start, you would never get past the first tier."
2. **Tier 1.5: linear (magnitude) Life.**
   > "tier 1.5, that should be the linear thing because that's definitely something we want."
3. **Multiple species and predation, with terrain in the same tier.**
   > "maybe we start with only two species, and what we're hoping to see is a predator prey rise and fall cycle."

   > "the concept of terrain … could kind of come in the same tier as multiple species"
4. **Dwellings and resource gathering (still Stone Age).**
   > "then the concept of building dwellings and perhaps resource gathering"
5. **Tech tiers, Stone Age to Dyson sphere.**
   > "tier one is … Stone Age collecting rocks and chopping down trees and fishing. And tier two is I don't know, copper mining"

   > "We are starting at stone age and we'll go up to some ultra future dyson sphere type tier … about the same level of complexity that factorio has for each era"

   Later concepts named: railways, logistics, bottlenecks.

Each tier is loosely specified:

> "each tier being kind of a collection of technologies and game concepts. That we leave kind of vague, but we kind of talk about what the general effect of them should be."

## Eval loop

### Simulate headless

> "actually doing the simulation doesn't require any of that visual element … we'll run a simulation for a hundred steps and for a thousand steps and for five thousand steps … at each of those checkpoints, we'll do a count of civilization A, civilization B, civilization C … we've given them a score based on that"

### Multi-metric scores

> "you could make give it a multi-dimensional scoring function."

> "there are a bunch of other evaluation scores and you want to kind of combine them all into one number. Is that how that would work?"

Claude proposed Pareto-style tracking across named metrics (as in AlphaEvolve). The human agreed: "uh, yes."

### Cheap checks gate expensive ones

> "maybe you want to sort of isolate parts of the evaluation … given that the world is in this state, this is how nature behaves … after 10 steps, there should be this much nature. After 20 steps, there should be this much nature"

Claude proposed a cascade: cheap predictable checks (e.g. nature recolonization) must pass before the expensive full-simulation test. The human agreed: "uh, yes."

### Iterate with forks

> "each iteration, you spawn multiple forks all with the same task, and the instruction is make a tiny change to the numbers kind of thing, and then each one gets a score, and then you move on."

### Tune each tier before moving on

> "build the game up tier by tier … and then you do the eval loop for however many iterations to kind of get some kind of behavior within that."

> "Um, and then move on to the next."

The spec carries per-tier scoring guidance:

> "the spec needs to include some guidelines about what the scoring function values for that tier."

If a tier stalls:

> "what you could be doing is then just refining the spec and trying to sort of start again … It might be time consuming cost tokens"

### Name the dynamics only in the fitness function

> "we can actually name the law and put it into the spec. But only in the part that is about measuring the fitness function."

> "What I'm hoping is that the fitness function will kind of make those dynamics happen for us without us having to prescribe anything."

### Randomize later

> "you start with the static tech tree and resource assignments, and you do the tier by tier with the eval loops, and then afterwards you go, all right, let's attempt the randomization"
