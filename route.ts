// Pick the department named in a router reply: exact match first, then the
// longest department name mentioned (so "factory-research" beats "research"-ish
// overlaps). Falls back to factory-research when nothing matches.
export function pickDept(reply: string, departments: string[]): string {
  const out = reply.trim().toLowerCase().replace(/[`'".]/g, "");
  if (departments.includes(out)) return out;
  const hits = departments.filter((d) => out.includes(d)).sort((a, b) => b.length - a.length);
  return hits[0] ?? "factory-research";
}

// Unhandled mailbox entries: skip dotfiles and the read/ archive.
export const pendingMail = (files: string[]) => files.filter((f) => !f.startsWith(".") && f !== "read");
