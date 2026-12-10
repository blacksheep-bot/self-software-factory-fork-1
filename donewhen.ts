// Queue-file lint: tasks should state a "Done when:" line.
export const hasDoneWhen = (text: string) => /^\s*\**done when:?/im.test(text);
export const doneWhenWarning = (task: string, text: string) =>
  hasDoneWhen(text) ? null : `WARNING: ${task} lacks a 'Done when:' line.`;
