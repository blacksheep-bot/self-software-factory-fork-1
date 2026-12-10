# Does task prompt length predict success?

Lead: departments/factory-research/leads/060-prompt-length-vs-success.md

## Method
- Prompt length = byte size of each task file in every `done/` directory (root + all departments): **n = 62**.
- Success signal = attempt count for that task in the main checkout's `logs/attempts.json` (1 = first-try success).
- Pearson r between length and attempts, computed by a Bun script over all 62.

## Findings
- **Correlation: undefined (r = NaN).** All 62 done tasks completed in exactly 1 attempt, so the outcome has zero variance.
- Length range: 189–1474 bytes, mean 507. Short (<300 B) and long (>900 B) prompts both succeeded first try.
- `logs/tasks.jsonl`: 18 rows, all `outcome: ok`. `logs/failures.json`: empty.
- Only multi-attempt tasks (3 attempts each) are *not* in done/: `queue/900-bootstrap.md` (an intentionally perpetual task), `engineering/010-idle-agent-stagnation` (gone from queue), `engineering/005-personality-mutation` (947 B, above mean). n=3 is too small to conclude anything; one data point is longer than average.

## Conclusion
In this repo, prompt length does not predict success because nothing in done/ failed. Requeues come from other causes (perpetual tasks, merge/slot issues), not prompt size.

## Recommendation
1. Don't impose prompt-length limits or templates — no evidence they help.
2. Make the success signal measurable: log every attempt (including failures and requeues with a reason) to `logs/tasks.jsonl`, not only `ok`. Re-run this analysis once ≥10 non-ok outcomes exist.
