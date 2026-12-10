# Push to remote after merging

From mailbox note1: "Make sure you're pushing to remote when things are merged."

ralph.ts commits and merges work locally but never pushes.

- After ralph merges finished work (and after its own commits), run `git push origin main`.
- If the push fails (e.g. remote ahead), log it and carry on; don't crash the loop.
- Update PLAN.md's loop description to mention the push.
