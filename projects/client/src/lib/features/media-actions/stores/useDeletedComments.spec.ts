import { HERETIC_ADDRESS } from '$mocks/data/movies/HERETIC_ADDRESS.ts';
import { mediaComment } from '$test/beds/comments/mediaComment.ts';
import { holdCommentDelete } from '$test/beds/request/holdCommentDelete.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { combineLatest, map } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { useCommentDelete } from './useCommentDelete.ts';
import { useDeletedComments } from './useDeletedComments.ts';

const COMMENT = mediaComment({ id: 1 });

async function renderDelete() {
  const { remove, isDeleted, isLeaving } = await renderStore(() => ({
    ...useCommentDelete(),
    ...useDeletedComments(),
  }));
  // Every state of the deleted comment's card, and of one beside it.
  const statesOf = (id: number) => ({
    deleted: collectStates(isDeleted.pipe(map((is) => is(id)))),
    leaving: collectStates(isLeaving.pipe(map((is) => is(id)))),
  });

  return {
    remove: () => remove({ comment: COMMENT, title: HERETIC_ADDRESS }),
    own: statesOf(COMMENT.id),
    other: statesOf(2),
    both: collectStates(
      combineLatest([isDeleted, isLeaving]).pipe(
        map(([isGone, isGoing]) => [isGone(COMMENT.id), isGoing(COMMENT.id)]),
      ),
    ),
  };
}

describe('store: useDeletedComments', () => {
  it('should read a comment as leaving until Trakt has accepted its delete, then as deleted', async () => {
    const { requested, release } = holdCommentDelete();
    const { remove, own, both } = await renderDelete();

    const removed = remove();
    await requested;
    expect(both.at(-1)).toEqual([false, true]);

    release();
    expect(await removed).toBe(true);
    expect(both.at(-1)).toEqual([true, false]);
    // Never deleted on the way there.
    expect(own.deleted.filter(Boolean)).toHaveLength(1);
  });

  it('should never read a comment as deleted when its delete fails', async () => {
    holdCommentDelete(500).release();
    const { remove, own, both } = await renderDelete();

    expect(await remove()).toBe(false);

    expect(own.leaving).toContain(true);
    expect(both.at(-1)).toEqual([false, false]);
    expect(own.deleted).not.toContain(true);
  });

  it('should leave every other comment as it is', async () => {
    const { remove, other } = await renderDelete();

    await remove();

    expect(other.deleted).not.toContain(true);
    expect(other.leaving).not.toContain(true);
  });
});
