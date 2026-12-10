# Avoid picking tasks touched by in-flight slots

Skip queue files already claimed by a running slot branch to reduce duplicate parallel work.

Done when: ralph never assigns the same task file to two slots concurrently, shown by a test.
