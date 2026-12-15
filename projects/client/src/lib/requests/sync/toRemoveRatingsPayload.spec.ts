import { describe, expect, it } from 'vitest';
import { toRemoveRatingsPayload } from './toRemoveRatingsPayload.ts';

describe('toRemoveRatingsPayload', () => {
  it.each(
    [
      ['movie', 'movies'],
      ['show', 'shows'],
      ['season', 'seasons'],
      ['episode', 'episodes'],
    ] as const,
  )('should create a top-level %s payload', (type, key) => {
    const result = toRemoveRatingsPayload(type, [7]);

    expect(result).toEqual({
      [key]: [{ ids: { trakt: 7 } }],
    });
  });
});
