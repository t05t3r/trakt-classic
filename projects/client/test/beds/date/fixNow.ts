import { onTestFinished, vi } from 'vitest';

// Fakes only `Date`, so timers keep firing while the clock stands still.
// The default `now` spares a spec that only moves the clock by offsets from picking a date.
export function fixNow(
  now: Date = new Date('2026-01-01T00:00:00Z'),
): (offsetMs: number) => void {
  onTestFinished(() => {
    vi.useRealTimers();
  });
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(now);

  return (offsetMs) => vi.setSystemTime(now.getTime() + offsetMs);
}
