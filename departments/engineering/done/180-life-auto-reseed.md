# Life: detect settled grid and auto-reseed

See docs/research/speed-control.md (option C). In the Life viewer, count the gens where under 0.5% of cells differ from the grid 2 gens back. After 50 calm gens in a row, show a "settled — new soup" banner for 2 s, then reseed with a new seed. Put the detection in a pure function with a unit test (a blinker-only grid settles; a glider on an empty grid does not).

Done when: the test passes and the viewer reseeds after settling.
