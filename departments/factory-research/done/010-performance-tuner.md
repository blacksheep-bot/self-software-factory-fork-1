# Performance tuner review

Review `logs/iterations.md` (costs, errors, which tasks ran). If the evidence supports it, adjust `tuning.json`:
- `maxSlots`: concurrent workers (capped at slots.ts MAX_SLOTS).
- `personalitySlots` / `personalityChars`: agent personality size.

Record the reasoning in the commit message. Then re-add this task to this queue with a higher number so it runs again occasionally.
