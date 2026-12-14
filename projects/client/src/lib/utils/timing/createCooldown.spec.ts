import { time } from '$lib/utils/timing/time.ts';
import { fixNow } from '$test/beds/date/fixNow.ts';
import { describe, expect, it } from 'vitest';
import { createCooldown } from './createCooldown.ts';

const WINDOW_MS = 500;

describe('util: createCooldown', () => {
  it('should accept the first call for a key', () => {
    fixNow();
    const { tryAccept } = createCooldown({ windowMs: WINDOW_MS });

    expect(tryAccept('a')).toBe(true);
  });

  it('should accept the first call for a key even when the clock reads below the window', () => {
    fixNow(new Date(0));
    const { tryAccept } = createCooldown({ windowMs: WINDOW_MS });

    expect(tryAccept('a')).toBe(true);
  });

  it('should refuse a call within the window and accept one once it has passed', () => {
    const standAt = fixNow();
    const { tryAccept } = createCooldown({ windowMs: WINDOW_MS });

    tryAccept('a');
    standAt(WINDOW_MS - 1);
    const inside = tryAccept('a');
    standAt(WINDOW_MS);
    const after = tryAccept('a');

    expect([inside, after]).toEqual([false, true]);
  });

  it('should measure the window from the last accepted call, not a refused one', () => {
    const standAt = fixNow();
    const { tryAccept } = createCooldown({ windowMs: WINDOW_MS });

    tryAccept('a');
    standAt(WINDOW_MS - 100);
    const refused = tryAccept('a');
    standAt(WINDOW_MS);
    const accepted = tryAccept('a');
    standAt(WINDOW_MS + 1);
    const nextRefused = tryAccept('a');

    expect([refused, accepted, nextRefused]).toEqual([false, true, false]);
  });

  it('should accept a call after the clock stepped back past the last stamp', () => {
    const standAt = fixNow();
    const { tryAccept } = createCooldown({ windowMs: WINDOW_MS });

    tryAccept('a');
    standAt(-time.minutes(10));

    expect(tryAccept('a')).toBe(true);
  });

  it('should keep each key its own window', () => {
    fixNow();
    const { tryAccept } = createCooldown({ windowMs: WINDOW_MS });

    expect([tryAccept('a'), tryAccept('b'), tryAccept('a')])
      .toEqual([true, true, false]);
  });

  it('should keep each instance its own window', () => {
    fixNow();
    const first = createCooldown({ windowMs: WINDOW_MS });
    const second = createCooldown({ windowMs: WINDOW_MS });

    expect([first.tryAccept('a'), second.tryAccept('a')]).toEqual([true, true]);
  });

  it('should forget every stamp on reset', () => {
    fixNow();
    const { tryAccept, reset } = createCooldown({ windowMs: WINDOW_MS });
    tryAccept('a');
    tryAccept('b');

    reset();

    expect([tryAccept('a'), tryAccept('b')]).toEqual([true, true]);
  });
});
