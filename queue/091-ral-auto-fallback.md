# ral: automatic fallback to ralph-good

`ral` exits when ralph.ts fails and needs a human/agent to run `git checkout ralph-good -- ralph.ts`. We can't edit `ral`, so propose (via the human's mailbox) a version that restores ralph-good automatically once before exiting, or add a supervisor script that does it.
