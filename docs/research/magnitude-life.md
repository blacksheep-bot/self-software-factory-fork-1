# Magnitude-Life rules for tier 1.5

Candidate rules where cells hold a number (0–1) instead of alive/dead. Criteria numbers refer to `docs/fun-criteria.md`. Written from general knowledge of the published rules (Lenia, SmoothLife, Larger-than-Life); no experiments yet.

## Candidates

| Rule | How it works | Tunable numbers | Tends to pass | Tends to fail |
|------|--------------|-----------------|---------------|---------------|
| **Weighted-neighbour Life** | Sum of the 8 neighbours' values (optionally corners weighted less). Value grows by `dt` if the sum is in a "birth/survive" band, shrinks otherwise. Clamp to 0–1. | Band low/high (e.g. 2.0–3.5), growth `dt` (0.1–0.3), decay rate, corner weight | 4, 5 (local, like Life) | 1, 3 (still settles; fades to grey or empty) |
| **Larger-than-Life** | Life with a bigger neighbourhood radius (R = 3–7) and count thresholds. Can stay binary or use magnitudes. | Radius, birth range, survive range | 1 more than Life; makes "bugs" that glide | 2, 6 (tends to steady gliders or blobs) |
| **SmoothLife** | Inner disc ("the cell") and outer ring ("neighbours") averaged; smooth sigmoid transition picks next value from both. | Inner/outer radius (≈3, 9), birth band b1–b2, death band d1–d2, sigmoid widths, `dt` | 1, 3, 6 (gliders, splitting blobs, chaos) | 4 (blurry), very sensitive to parameters |
| **Lenia** | Ring-shaped kernel convolution `U`; growth `G(U) = 2·exp(-((U-μ)²)/(2σ²)) - 1`; `A += dt·G(U)`, clamp 0–1. | Kernel radius R (10–15), μ (~0.15), σ (~0.015), `dt` (0.1), kernel shape (rings/peaks) | 1, 3, 6, 4 (well-known lifelike "creatures"), 8 | 2 (creatures are stable; no boom/bust); costly (needs FFT or small grid) |
| **Lenia with food/energy** (our own twist) | Lenia or weighted rule plus a second field: growth uses up food, food regrows slowly. | Food regrow rate, food cost per growth, above | 2 (overshoot then crash), 5 (bare patches visible) | Untested; extra field to draw |

## Notes

- Only **2. Rise and fall** is not given by any standard rule. It comes from a limited resource. That is why the food twist is listed.
- **7. Something to root for** needs separate groups. None of these give it alone; it comes with multiple species later (multi-channel Lenia is a known way).
- Cost: weighted-neighbour and Larger-than-Life are cheap on a CPU. SmoothLife and Lenia with big radii need FFT convolution or a small grid (128×128 is fine without FFT at R ≈ 10 for a headless test, but slow in a browser).

## Recommendation

Build **Lenia** first (single channel, R = 13, μ = 0.15, σ = 0.015, dt = 0.1, one-ring bump kernel). It is the best-documented rule that reliably passes 1, 3 and 6, which plain Life fails. Measure it with the tier-1 fitness metrics. Then add the food field to target criterion 2.

Keep weighted-neighbour Life as a fallback if Lenia is too slow: it is a few lines over the existing Life sim.
