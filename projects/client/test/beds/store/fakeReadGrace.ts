import { onTestFinished, vi } from 'vitest';

// RxJS times the grace of a dropped read with an interval, as `waitFor` times its polls.
export function fakeReadGrace() {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  onTestFinished(() => {
    vi.useRealTimers();
  });

  return {
    passReadGrace: async (): Promise<void> => {
      await vi.runAllTimersAsync();
    },
  };
}
