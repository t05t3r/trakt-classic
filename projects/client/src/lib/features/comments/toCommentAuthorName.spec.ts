import { mediaComment } from '$test/beds/comments/mediaComment.ts';
import { describe, expect, it } from 'vitest';
import { toCommentAuthorName } from './toCommentAuthorName.ts';

const AUTHOR = mediaComment({ id: 1 }).user;

describe('toCommentAuthorName', () => {
  it("should give the author's display name", () => {
    expect(toCommentAuthorName(AUTHOR)).toBe('User 1');
  });

  it('should give no name of a deleted author, whatever the API sent', () => {
    expect(toCommentAuthorName({ ...AUTHOR, isDeleted: true }))
      .toBe('Deleted user');
  });
});
