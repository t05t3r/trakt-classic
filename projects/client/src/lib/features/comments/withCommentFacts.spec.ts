import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { CommentFacts } from '$lib/features/comments/stores/useCommentFacts.ts';
import { mediaComment } from '$test/beds/comments/mediaComment.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { describe, expect, it } from 'vitest';
import { withCommentFacts } from './withCommentFacts.ts';

const FACTS: CommentFacts = { isWatched: true, hidesSpoilers: false };
const COMMENT = mediaComment({ id: 1 });

describe('util: withCommentFacts', () => {
  it.each([
    { name: 'a list of comments', data: [COMMENT, mediaComment({ id: 2 })] },
    { name: 'one comment', data: COMMENT },
  ])('should hand on $name with the facts', ({ data }) => {
    expect(withCommentFacts({ kind: 'ready', data }, FACTS))
      .toEqual({ kind: 'ready', data: { shown: data, facts: FACTS } });
  });

  it('should load until the facts are known', () => {
    expect(withCommentFacts({ kind: 'ready', data: COMMENT }, undefined))
      .toEqual(LOADING_STATUS);
  });

  it.each([LOADING_STATUS, EMPTY_STATUS, FAILED_STATUS])(
    'should hand on a read that is $kind, the facts known or not',
    (status) => {
      expect(withCommentFacts(status, FACTS)).toBe(status);
      expect(withCommentFacts(status, undefined)).toBe(status);
    },
  );
});
