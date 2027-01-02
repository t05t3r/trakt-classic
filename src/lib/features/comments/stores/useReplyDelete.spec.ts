import { renderReplyDelete } from '#test/beds/comments/renderReplyDelete.ts';
import { holdCommentDelete } from '#test/beds/request/holdCommentDelete.ts';
import { describe, expect, it } from 'vitest';

describe('store: useReplyDelete', () => {
  it("should step its comment's replies down by one once Trakt has accepted", async () => {
    const { requested, release } = holdCommentDelete();
    const { remove, figures } = await renderReplyDelete();

    const removed = remove();
    await requested;
    expect(figures).toEqual([2]);

    release();
    expect(await removed).toBe(true);
    expect(figures).toEqual([2, 1]);
  });

  it('should step the comment the reply was deleted from, not the one shown by the answer', async () => {
    const { requested, release } = holdCommentDelete();
    const { remove, showParent, figures, figuresOf } =
      await renderReplyDelete();
    const other = { id: 7, replyCount: 5 };
    const otherFigures = figuresOf(other);
    const removed = remove();
    await requested;

    showParent(other);
    release();
    await removed;

    expect(figures).toEqual([2, 1]);
    expect(otherFigures).toEqual([5]);
  });

  it('should step from the count at the press, so a read that lands meanwhile without the reply shows its own', async () => {
    const { requested, release } = holdCommentDelete();
    const { remove, showParent, figuresOf } = await renderReplyDelete();
    const read = { id: 1, replyCount: 1 };
    const figures = figuresOf(read);
    const removed = remove();
    await requested;

    showParent(read);
    release();
    await removed;

    expect(figures).toEqual([1]);
  });

  it('should step nothing when the delete fails', async () => {
    holdCommentDelete(500).release();
    const { remove, figures } = await renderReplyDelete();

    expect(await remove()).toBe(false);

    expect(figures).toEqual([2]);
  });
});
