// Find task slugs (filename minus NNN- prefix) queued more than once across queues.
export function duplicateSlugs(tasks: { dir: string; file: string }[]): Map<string, string[]> {
  const bySlug = new Map<string, string[]>();
  for (const t of tasks) {
    const slug = t.file.replace(/^\d+-/, "");
    bySlug.set(slug, [...(bySlug.get(slug) ?? []), `${t.dir}/${t.file}`]);
  }
  return new Map([...bySlug].filter(([, paths]) => paths.length > 1));
}
