import { test, expect } from "bun:test";
import { tunerDue } from "./tasklog";
const t = (task: string) => ({ task });
test("tuner due with no prior tuner", () => expect(tunerDue([t("a.md")])).toBe(true));
test("tuner not due right after a tuner", () => expect(tunerDue([t("x/010-performance-tuner.md"), ...Array(14).fill(t("a.md"))])).toBe(false));
test("tuner due after 15", () => expect(tunerDue([t("x/010-performance-tuner.md"), ...Array(15).fill(t("a.md"))])).toBe(true));
