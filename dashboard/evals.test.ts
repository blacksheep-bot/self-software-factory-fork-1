import { test, expect } from "bun:test";
import { parseEvals, metricNames } from "./evals";

test("parses recent runs newest first, skips junk", () => {
  const src = [
    `{"at":"1","ruleset":"a","metrics":{"survival":1}}`,
    `garbage`,
    `{"at":"2","ruleset":"b","metrics":{"diversity":2,"survival":0.5}}`,
    `{"nope":1}`,
  ].join("\n");
  const runs = parseEvals(src);
  expect(runs.map((r) => r.ruleset)).toEqual(["b", "a"]);
  expect(metricNames(runs)).toEqual(["diversity", "survival"]);
  expect(parseEvals(src, 1).map((r) => r.ruleset)).toEqual(["b"]);
});
