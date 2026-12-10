// Serialise async sections: each call to the returned function waits for the
// previous one to finish (even if it threw) before running.
export function makeLock() {
  let tail: Promise<unknown> = Promise.resolve();
  return <T>(fn: () => Promise<T>): Promise<T> => {
    const run = tail.then(fn, fn);
    tail = run.catch(() => {});
    return run;
  };
}
