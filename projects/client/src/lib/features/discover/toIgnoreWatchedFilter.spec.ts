import { describe, expect, it } from 'vitest';
import { toIgnoreWatchedFilter } from './toIgnoreWatchedFilter.ts';

describe('util: toIgnoreWatchedFilter', () => {
  it("should ask for the API's unwatched titles while the eye hides the watched", () => {
    expect(toIgnoreWatchedFilter(true)).toEqual({ ignore_watched: true });
  });

  it('should send no filter while the eye hides nothing', () => {
    expect(toIgnoreWatchedFilter(false)).toBeUndefined();
  });
});
