import { mediaComment } from '#test/beds/comments/mediaComment.ts';
import { renderCommentReaction } from '#test/beds/media-actions/renderCommentReaction.ts';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { resetReactionCounts } from './resetReactionCounts.ts';

describe('resetReactionCounts', () => {
  it('should show the read counts again over the counts a reaction stepped', async () => {
    const comment = mediaComment({ id: 1, reactions: { love: 2 } });
    const { react, reactions } = await renderCommentReaction(comment);
    await react('love');
    expect(await firstValueFrom(reactions)).toEqual(
      mediaComment({ id: 1, reactions: { love: 3 } }).reactions,
    );

    resetReactionCounts();

    expect(await firstValueFrom(reactions)).toEqual(comment.reactions);
  });
});
