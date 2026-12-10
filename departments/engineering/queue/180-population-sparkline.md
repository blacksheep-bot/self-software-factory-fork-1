# Population sparkline under the Life grid

See docs/research/population-sparkline.md (candidate A). Ring buffer of live count, 400-tick window, canvas polyline under the grid, y auto-scaled with a 10% minimum span. Per-species lines later (candidate B).

Done when: the viewer shows a sparkline that updates each tick, with a test for the ring buffer and scaling.
