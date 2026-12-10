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
