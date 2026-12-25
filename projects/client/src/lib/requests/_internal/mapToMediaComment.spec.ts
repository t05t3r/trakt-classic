import { commentResponse } from '$test/beds/request/commentResponse.ts';
import { describe, expect, it } from 'vitest';
import { mapToMediaComment } from './mapToMediaComment.ts';

describe('mapToMediaComment', () => {
  it("should give the count of each of the seven reactions, in the API's order whatever order they came in", () => {
    const { reactions } = mapToMediaComment({
      ...commentResponse({ id: 1 }),
      reactions: {
        distribution: {
          spoiler: 7,
          bravo: 6,
          shocked: 5,
          laugh: 4,
          love: 3,
          dislike: 2,
          like: 1,
        },
      },
    });

    expect(reactions).toEqual([
      { type: 'like', count: 1 },
      { type: 'dislike', count: 2 },
      { type: 'love', count: 3 },
      { type: 'laugh', count: 4 },
      { type: 'shocked', count: 5 },
      { type: 'bravo', count: 6 },
      { type: 'spoiler', count: 7 },
    ]);
  });

  it('should count a comment that came with no reactions at none of each', () => {
    const { reactions } = mapToMediaComment(commentResponse({ id: 1 }));

    expect(reactions).toHaveLength(7);
    expect(reactions.every(({ count }) => count === 0)).toBe(true);
  });
});
