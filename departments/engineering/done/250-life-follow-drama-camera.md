# Life viewer: opt-in "follow drama" camera

See docs/research/camera-follows-drama.md (recommendation C). Per-16×16-tile novelty score (cell differs from t−2), EMA α=0.05, switch only at 1.5× current score, minimum dwell 150 ticks, eased pan, minimap rectangle. Toggle defaults off. Pure scorer in life/camera.ts with unit tests (blinker field scores ~0; glider scores >0).

Done when: the toggle works in the Life viewer, and a test shows the scorer ignores a blinker and follows a glider.
