# Lint queue files for a Done-when line

Add a check in ralph.ts that warns (logs) when a picked task lacks a 'Done when:' line.

Done when: ralph logs a warning for tasks without 'Done when:' and a bun test covers it.
