// Personality file validator (docs/research/personality-mutation.md).
// Slots are "- " bullet lines under "## Personality" in agents/<name>.md.
export const slotsOf = (text: string) => {
  const section = text.split(/^## Personality\s*$/m)[1]?.split(/^## /m)[0] ?? "";
  return section.split("\n").filter((l) => l.startsWith("- ")).map((l) => l.slice(2));
};

export const checkPersonality = (before: string | null, after: string, maxSlots = 5, maxChars = 200) => {
  const errors: string[] = [];
  const now = slotsOf(after);
  if (now.length > maxSlots) errors.push(`${now.length} slots > ${maxSlots}`);
  now.forEach((s, i) => s.length > maxChars && errors.push(`slot ${i + 1} is ${s.length} chars > ${maxChars}`));
  if (before !== null) {
    const old = slotsOf(before);
    let changed = 0;
    for (let i = 0; i < Math.max(old.length, now.length); i++) if (old[i] !== now[i]) changed++;
    if (changed > 1) errors.push(`${changed} slots changed; at most 1 allowed`);
  }
  return errors;
};

// History entry (agents/<name>.history.md, added lines) must cite these fields.
export const HISTORY_FIELDS = ["tasks", "observed", "intent", "metric"];
export const checkHistory = (added: string) =>
  HISTORY_FIELDS.filter((k) => !new RegExp(`^\\W*${k}:`, "im").test(added)).map((k) => `history entry missing ${k}:`);

// CLI: bun personality.ts <base-ref> — checks agents/*.md changed since base.
if (import.meta.main) {
  const base = process.argv[2] ?? "main";
  const files = (await Bun.$`git diff --name-only ${base} -- agents`.text()).split("\n").filter((f) => /^agents\/[\w-]+\.md$/.test(f) && !f.endsWith("README.md"));
  let bad = 0;
  for (const f of files) {
    const before = await Bun.$`git show ${base}:${f}`.quiet().text().catch(() => null);
    const after = await Bun.file(f).text().catch(() => "");
    const errs = checkPersonality(before, after);
    if (before !== null && slotsOf(before).join("\n") !== slotsOf(after).join("\n")) {
      const h = f.replace(/\.md$/, ".history.md");
      const added = (await Bun.$`git diff ${base} -- ${h}`.quiet().text().catch(() => "")).split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++")).map((l) => l.slice(1)).join("\n");
      errs.push(...checkHistory(added));
    }
    for (const e of errs) { console.error(`${f}: ${e}`); bad++; }
  }
  process.exit(bad ? 1 : 0);
}
