// Wraps `setInterval`, once per spec file, and returns what stops those still running and takes the wrapper off.
export function watchIntervals(): () => void {
  const start = globalThis.setInterval;
  const started = new Set<ReturnType<typeof setInterval>>();

  globalThis.setInterval = ((...args: Parameters<typeof setInterval>) => {
    const interval = start(...args);
    started.add(interval);
    return interval;
  }) as typeof setInterval;

  return () => {
    started.forEach((interval) => clearInterval(interval));
    globalThis.setInterval = start;
  };
}
