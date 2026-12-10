import { test, expect } from "bun:test";
import { tunerDue } from "./tasklog";
const t = (task: string) => ({ task });
test("tuner due with no prior tuner", () => expect(tunerDue([t("a.md")])).toBe(true));
test("tuner not due right after a tuner", () => expect(tunerDue([t("x/010-performance-tuner.md"), ...Array(14).fill(t("a.md"))])).toBe(false));
test("tuner due after 15", () => expect(tunerDue([t("x/010-performance-tuner.md"), ...Array(15).fill(t("a.md"))])).toBe(true));

import { tuneDue } from "./tasklog";
test("tuneDue counts agent tasks since last tune", () => {
  const t = (task: string, agent?: string) => ({ task, agent });
  expect(tuneDue([t("a", "ada"), t("b", "ada")], "ada")).toBe(false);
  expect(tuneDue([t("a", "ada"), t("b", "ezra"), t("c", "ada"), t("d", "ada")], "ada")).toBe(true);
  expect(tuneDue([t("a", "ada"), t("b", "ada"), t("x/050-tune-ada.md", "quill"), t("c", "ada")], "ada")).toBe(false);
});
