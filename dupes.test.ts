import { test, expect } from "bun:test";
import { duplicateSlugs } from "./dupes";

test("flags same slug across queues, ignores unique ones", () => {
  const d = duplicateSlugs([
    { dir: "queue", file: "010-outcome-log.md" },
    { dir: "departments/engineering/queue", file: "020-outcome-log.md" },
    { dir: "queue", file: "030-other.md" },
  ]);
  expect([...d.keys()]).toEqual(["outcome-log.md"]);
  expect(d.get("outcome-log.md")).toEqual(["queue/010-outcome-log.md", "departments/engineering/queue/020-outcome-log.md"]);
});
