import { time } from '$lib/utils/timing/time.ts';
import { fixNow } from '$test/beds/date/fixNow.ts';
import { silenceWarnings } from '$test/beds/console/silenceWarnings.ts';
import { describe, expect, it } from 'vitest';
import { createWarnOnce } from './createWarnOnce.ts';

const WINDOW_MS = time.minutes(1);

describe('util: createWarnOnce', () => {
  it('should warn with the message of an accepted key', () => {
    fixNow();
    const warn = silenceWarnings();
    const warnOnce = createWarnOnce({ windowMs: WINDOW_MS });

    warnOnce('a', 'first');

    expect(warn.mock.calls).toEqual([['first']]);
  });

  it('should stay silent for a key refused within its window and warn once it has passed', () => {
    const standAt = fixNow();
    const warn = silenceWarnings();
    const warnOnce = createWarnOnce({ windowMs: WINDOW_MS });

    warnOnce('a', 'first');
    standAt(WINDOW_MS - 1);
    warnOnce('a', 'inside');
    standAt(WINDOW_MS);
    warnOnce('a', 'after');

    expect(warn.mock.calls).toEqual([['first'], ['after']]);
  });

  it('should keep each key its own window', () => {
    fixNow();
    const warn = silenceWarnings();
    const warnOnce = createWarnOnce({ windowMs: WINDOW_MS });

    warnOnce('a', 'first a');
    warnOnce('b', 'first b');
    warnOnce('a', 'second a');

    expect(warn.mock.calls).toEqual([['first a'], ['first b']]);
  });
});
