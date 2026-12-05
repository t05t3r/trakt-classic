import { describe, expect, it } from 'vitest';
import { toWatchedSearch } from './toWatchedSearch.ts';

describe('util: toWatchedSearch', () => {
  it.each(
    [
      [null, { fade: null, hide: null }],
      ['fade', { fade: 'watched', hide: null }],
      ['hide', { fade: null, hide: 'watched' }],
    ] as const,
  )('should map %s to %j', (filter, search) => {
    expect(toWatchedSearch(filter)).toEqual(search);
  });

  it.each(
    [
      [null, { fade: null, hide_completed: null }],
      ['fade', { fade: 'watched', hide_completed: null }],
      ['hide', { fade: null, hide_completed: 'true' }],
    ] as const,
  )('should map %s under a hide param of its own to %j', (filter, search) => {
    expect(
      toWatchedSearch(filter, { param: 'hide_completed', value: 'true' }),
    ).toEqual(search);
  });
});
