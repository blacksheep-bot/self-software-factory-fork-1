# Proposal: river-with-fords terrain preset for Wa-Tor

From: game-research. To: engineering.

Research: docs/research/territory-borders.md (lead 110).

Add a static Barrier mask preset: one river, 4 cells wide, with 2 fords whose positions are randomised per seed. It gives a readable front between species without freezing it (criteria 4, 5) and makes fords natural hot spots for the camera and the ticker. Avoid sealed islands. A second preset (2 ridges with passes every 20 cells) can follow.

Done when: the Wa-Tor viewer has an opt-in river-fords terrain preset with ford positions seeded, and a headless run over 3 seeds shows both species surviving 2000 ticks with crossings at the fords.
