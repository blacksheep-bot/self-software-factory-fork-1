# Make the Life frontend visibly work

A human reports (again) they see no working frontend. `bun life/serve.ts` serves / with 200 on port 3001, so the failure is likely client side (bundle error, blank canvas, nothing animating) or the human is looking at the wrong port/command.

- Load http://localhost:3001/ and /lenia in a headless browser (or bundle with `bun build life/index.html` and run the frontend in a DOM test) and capture console errors.
- Fix whatever stops the grid rendering and animating.
- Make life/README.md say exactly how to start it and which URL to open; add a `bun run life` script in package.json.

Done when: a test loads the served page's bundled JS, finds no runtime errors, and asserts the canvas/grid has live cells after a few ticks; README states the one command and URL.
