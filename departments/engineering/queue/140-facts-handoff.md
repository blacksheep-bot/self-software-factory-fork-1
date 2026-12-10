# Add docs/FACTS.md handoff

See docs/research/context-handoff.md. Create docs/FACTS.md seeded with facts 1-7 from that doc (one line each, with source), inject it into every worker prompt in ralph.ts after PLAN.md, and add the worker rule "If you discovered something a future iteration would need, add one line to docs/FACTS.md (max 40 lines)."

Done when: a worker prompt built by ralph.ts contains FACTS.md content, and docs/FACTS.md has at least 7 lines.
