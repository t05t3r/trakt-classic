import { mediaComment } from '#test/beds/comments/mediaComment.ts';
import { describe, expect, it } from 'vitest';
import { toRankedReactions } from './toRankedReactions.ts';

const countsOf = (reactions: Parameters<typeof mediaComment>[0]['reactions']) =>
  mediaComment({ id: 1, reactions }).reactions;

describe('toRankedReactions', () => {
  it("should rank the shown counts by the read's, equal ones in the read's order", () => {
    expect(
      toRankedReactions({
        read: countsOf({ like: 5, love: 5, laugh: 6 }),
        shown: countsOf({ like: 4, love: 6, laugh: 6, bravo: 1 }),
      }),
    ).toEqual([
      { type: 'laugh', count: 6 },
      { type: 'like', count: 4 },
      { type: 'love', count: 6 },
      { type: 'dislike', count: 0 },
      { type: 'shocked', count: 0 },
      { type: 'bravo', count: 1 },
      { type: 'spoiler', count: 0 },
    ]);
  });
});
