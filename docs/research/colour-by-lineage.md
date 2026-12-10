# Colour by lineage

Lead: departments/game-research/leads/070-colour-by-lineage.md. Question: if offspring inherit a slowly drifting hue, can viewers see families spread and compete?

## Prior art

- **Avida / Tierra viewers, Polyworld, "The Bibites"**: colour cells by genotype or lineage. Viewers can see clades take over, split and die out.
- **Multi-colour Life variants (Immigration, QuadLife)**: a newborn cell takes the majority colour of its parents. Two-colour Life makes territory and invasion easy to read without changing dynamics.
- **Lenia/particle-life demos**: hue per species is the main way people tell creatures apart.
- **Phylogenetic "Muller plots"**: a stacked area chart of lineage share over time. It is the standard way to show clades rise and fall.

## Candidates

| # | Candidate | Tunable numbers | Cost | Criteria served |
|---|-----------|-----------------|------|-----------------|
| A | **Inherited hue + drift**: child hue = parent hue (or circular mean of the parents) + random ±δ | δ = 1–4° per birth; saturation 70–90%; seed hues spread evenly (N founders, 360/N apart) | One float per cell plus a few ops per birth. Tiny. | 4, 7, 3, 5 |
| B | **Majority-colour Life (QuadLife style)**: discrete 2–4 colours, child takes the majority | number of colours 2–4 | Smallest. No drift, so no families inside a colour. | 4, 7 |
| C | **Hue = hash of genome/rule params** | none | Needs genomes (species work). Colour shows "what it is", not "who it came from". | 4, 3 |
| D | **A + Muller/share strip** in the dashboard: top 5 hue bins over time | bins 12–24; history 500 ticks | Small UI work | 2, 5, 6 |

## Tuning notes (reasoning, not yet playtested)

- δ too high (>10°/birth) turns everything into rainbow noise within a few hundred ticks: fails 4.
- δ = 0 freezes families as founders: readable, but you never see a new family branch off (loses 6).
- About 2° per birth gives visible splits after roughly 50–100 generations. That fits criterion 8 (something notable every 10–30 s).
- In Life, a cell with 3 parents: use the circular mean of their hues so that borders blend instead of flickering.
- Use at most 6–8 founder hues. More than that and viewers can't name the actors in 10 seconds.

## Recommendation

**Build A, with δ ≈ 2° and 6 founder hues. Add D later if A proves fun.** It costs almost nothing and changes no rules, so it can't make runs worse. It directly serves criteria 4 (readable) and 7 (something to root for), and it makes 3 (runs differ) visible: the end-state screenshot shows which colour won. It does not fix 1 or 2 by itself; those still need rule changes.

Playtest check before keeping it: 5 seeds, 2,000 ticks each. Can a new viewer say which family is winning within 10 s? Does at least one visible branch (a new hue spreading) happen per run?
