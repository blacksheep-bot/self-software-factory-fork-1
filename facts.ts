// docs/FACTS.md: curated one-line facts handed to every worker (docs/research/context-handoff.md).
export const factsSection = async (path = "docs/FACTS.md") => {
  const f = Bun.file(path);
  if (!(await f.exists())) return "";
  return `\n\nKnown facts (docs/FACTS.md):\n${(await f.text()).trim()}`;
};
