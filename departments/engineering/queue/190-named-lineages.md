# Named lineages

Depends on 180-colour-by-lineage. See docs/research/named-individuals.md, candidate A.

Give each founder hue a generated syllable name. Show the top 3 lineages by cell count with age in the viewer. Post a ticker line when one goes extinct (0 cells for 20 ticks).

Done when: the viewer shows named top-3 lineages, and a test covers the extinction rule.

## Progress
- Done: `life/lineage.ts` (names, top-3, extinction after 20 zero ticks) and its test, `life/lineage.test.ts`.
- Left: once 180-colour-by-lineage lands, feed per-hue counts to `Lineages.step()` each tick. Show `top()` in the viewer and post the extinction lines to the ticker.
- Blocked (2026-12-10): 180-colour-by-lineage still unmerged (only on slot/1 branch, commit 6c1853a). life/ has no hue data yet. Don't pick this until 180 is in done/.

## Merge conflict (2026-12-10T05:32:37.024Z)

Branch `slot/1/190-named-lineages` conflicts with main. Resume it: `git merge main` in that branch, resolve the conflicts, then finish the task.
