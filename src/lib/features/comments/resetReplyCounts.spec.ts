import { renderReplyDelete } from '#test/beds/comments/renderReplyDelete.ts';
import { describe, expect, it } from 'vitest';
import { resetReplyCounts } from './resetReplyCounts.ts';

describe('resetReplyCounts', () => {
  it('should show the read figure again over the figure a delete stepped', async () => {
    const { remove, figures } = await renderReplyDelete();
    await remove();
    expect(figures).toEqual([2, 1]);

    resetReplyCounts();

    expect(figures).toEqual([2, 1, 2]);
  });
});
