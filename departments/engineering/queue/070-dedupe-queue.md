# Warn on near-duplicate queue filenames

Before queueing, detect files in any queue sharing the same slug (e.g. *-outcome-log.md) and log it.

Done when: ralph logs duplicate slugs across queues at startup and a test covers it.
