# Sound cues: does audio make a quiet sim more watchable?

Lead: `departments/game-research/leads/120-sound-cues.md`. Judged against `docs/fun-criteria.md`.

## What's known

- Generative/ambient sims (Electroplankton, Brian Eno's Bloom, "Listen to Wikipedia", hatnote) show that sparse, pentatonic, soft-attack tones triggered by events are soothing for long sessions. Dense or dissonant triggers become noise within a minute.
- Data sonification work: pitch maps well to one continuous value (population); event *rate* maps well to note density. Listeners hear trends ("it's getting quieter") without watching.
- The main failure is rate: Life-like grids have hundreds of births/deaths per tick. Per-cell sounds are unusable; you must aggregate.

## Candidates

| # | Candidate | Tunable numbers | Cost | Fun criteria served |
|---|-----------|-----------------|------|---------------------|
| A | Per-tick tone, pitch = population (log scale, pentatonic snap) | min/max pitch (C3–C5), notes per second cap (≤4), volume 0.1 | Small: ~40 lines Web Audio, one oscillator + gain envelope | 2 Rise and fall (hear the arc), 8 Pacing |
| B | Event chimes: one tone per *notable* event (extinction, species overtake, crash >30% in 50 ticks) from the event ticker | cooldown ≥2 s, distinct timbre per event type | Small if event ticker exists; reuse its events | 5 Cause/effect, 6 Surprise, 8 Pacing (pulls eyes back) |
| C | Per-species voice: each species gets its own pitch register, volume = its share | 2–3 voices, crossfade 0.5 s | Medium | 7 Something to root for, 4 Readable |
| D | Raw birth/death clicks | — | Small | None: fails at real event rates; annoying |

## Recommendation

Build **B first, then A**, behind a mute toggle that defaults **off** (browsers block autoplay anyway; sound must be opt-in).

- B gives the strongest "is this fun?" win: a chime calls the eyes back for the rare moment (criteria 5, 6, 8) and is quiet the rest of the time, so it can't get annoying.
- A is a cheap background layer that lets a viewer hear rise and fall (criterion 2). Cap at 4 notes/s, pentatonic, volume ≤0.1, else it grates.
- Skip D. Consider C only once two-species runs reliably sustain both species.

## Playtest to confirm

Theory isn't enough here. A 5-minute playtest with B+A on: does the listener look back at the screen on each chime, and do they leave sound on? If they mute it before 5 minutes, drop A and keep only B.
