// Tuners run only after TUNER_GAP tasks have been logged since the last tuner.
export const TUNER_GAP = 15;
export function tunerDue(entries: { task: string }[], gap = TUNER_GAP): boolean {
  let since = 0;
  for (let i = entries.length - 1; i >= 0; i--) {
    if (entries[i]!.task.endsWith("-performance-tuner.md")) return since >= gap;
    since++;
  }
  return true;
}

// Personality tune trigger (docs/research/personality-mutation.md): an agent is
// due a tune task after K tasks logged for it since its last tune task.
export const TUNE_K = 3;
export function tuneDue(entries: { task: string; agent?: string }[], agent: string, k = TUNE_K): boolean {
  let since = 0;
  for (let i = entries.length - 1; i >= 0; i--) {
    const e = entries[i]!;
    if (e.task.endsWith(`-tune-${agent}.md`)) break;
    if (e.agent === agent) since++;
  }
  return since >= k;
}
