import { currentUserCommentReactionsQuery } from '#lib/features/auth/queries/currentUserCommentReactionsQuery.ts';
import { InvalidateAction } from '#lib/requests/models/InvalidateAction.ts';
import { COMMENT_REACTION_URL } from '#mocks/data/comments/COMMENT_REACTION_URL.ts';
import { FAILED_WRITE_TOAST } from '#mocks/data/media-actions/FAILED_WRITE_TOAST.ts';
import { OWN_COMMENT_REACTIONS_URL } from '#mocks/data/users/OWN_COMMENT_REACTIONS_URL.ts';
import { server } from '#mocks/server.ts';
import { mediaComment } from '#test/beds/comments/mediaComment.ts';
import { toastTexts } from '#test/beds/feedback/toastTexts.ts';
import { describeKeptWrite } from '#test/beds/media-actions/describeKeptWrite.ts';
import { renderCommentReaction } from '#test/beds/media-actions/renderCommentReaction.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { recordWrites } from '#test/beds/request/recordWrites.ts';
import { serveOwnReactions } from '#test/beds/request/serveOwnReactions.ts';
import { collectStates } from '#test/beds/store/collectStates.ts';
import { readKnown } from '#test/beds/store/readKnown.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { http, HttpResponse } from 'msw';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { useCommentReaction } from './useCommentReaction.ts';

const COMMENT = mediaComment({ id: 1, reactions: { like: 5, love: 2 } });

const countsOf = (reactions: { like: number; love: number }) =>
  mediaComment({ id: 1, reactions }).reactions;

describe('store: useCommentReaction', () => {
  it('should read the kind the viewer reacted with', async () => {
    serveOwnReactions([{ id: 2, type: 'laugh' }, { id: 1, type: 'love' }]);

    const { reaction } = await renderCommentReaction(COMMENT);

    expect(await firstValueFrom(reaction)).toBe('love');
  });

  it('should read no kind on a comment the viewer has not reacted to', async () => {
    serveOwnReactions([{ id: 2, type: 'laugh' }]);

    const { reaction } = await renderCommentReaction(COMMENT);

    expect(await firstValueFrom(reaction)).toBeNull();
  });

  it('should show the reaction and count it while its request is in flight', async () => {
    const { react, reaction, reactions, isUpdating } =
      await renderCommentReaction(COMMENT);
    const write = holdRequest({ method: 'post', url: COMMENT_REACTION_URL });

    const reacting = react('love');
    await write.requested;
    const inFlight = {
      reaction: await firstValueFrom(reaction),
      reactions: await firstValueFrom(reactions),
      isUpdating: await firstValueFrom(isUpdating),
    };
    write.release();

    expect(await reacting).toBe(true);
    expect(inFlight).toEqual({
      reaction: 'love',
      reactions: countsOf({ like: 5, love: 3 }),
      isUpdating: true,
    });
    expect(await firstValueFrom(isUpdating)).toBe(false);
  });

  it("should post the kind and refetch the viewer's own reactions alone", async () => {
    const { react } = await renderCommentReaction(COMMENT);

    const requests = await captureRequests(() => react('love'), {
      pathIncludes: '/',
    });

    expect(requests).toEqual([
      'POST /comments/1/reactions/love',
      'GET /users/reactions/comments',
    ]);
  });

  it("should take the viewer's own reaction back with a delete of its kind", async () => {
    serveOwnReactions([{ id: 1, type: 'love' }]);
    const { react, reaction, reactions } = await renderCommentReaction(COMMENT);
    const writes = recordWrites();
    const write = holdRequest({ method: 'delete', url: COMMENT_REACTION_URL });

    const reacting = react('love');
    await write.requested;
    const inFlight = {
      reaction: await firstValueFrom(reaction),
      reactions: await firstValueFrom(reactions),
    };
    write.release();

    expect(await reacting).toBe(true);
    expect(inFlight).toEqual({
      reaction: null,
      reactions: countsOf({ like: 5, love: 1 }),
    });
    expect(writes).toEqual(['DELETE /comments/1/reactions/love']);
  });

  it('should replace a reaction with one post of the new kind, both counts moving at once', async () => {
    serveOwnReactions([{ id: 1, type: 'love' }]);
    const { react, reaction, reactions } = await renderCommentReaction(COMMENT);
    const shown = collectStates(reactions);
    const writes = recordWrites();
    serveOwnReactions([{ id: 1, type: 'like' }]);

    expect(await react('like')).toBe(true);

    expect(await firstValueFrom(reaction)).toBe('like');
    expect(shown).toEqual([
      countsOf({ like: 5, love: 2 }),
      countsOf({ like: 6, love: 1 }),
    ]);
    expect(writes).toEqual(['POST /comments/1/reactions/like']);
  });

  it.each(['like', 'love'] as const)(
    'should refuse a press on %s while a like is pending on the comment',
    async (kind) => {
      const { react, reaction, reactions } = await renderCommentReaction(
        COMMENT,
      );
      const writes = recordWrites();
      const write = holdRequest({ method: 'post', url: COMMENT_REACTION_URL });

      const reacting = react('like');
      await write.requested;
      const second = await react(kind);
      const inFlight = {
        reaction: await firstValueFrom(reaction),
        reactions: await firstValueFrom(reactions),
      };
      write.release();
      await reacting;
      await waitNegativeClaim();

      expect(second).toBe(false);
      expect(inFlight).toEqual({
        reaction: 'like',
        reactions: countsOf({ like: 6, love: 2 }),
      });
      expect(writes).toEqual(['POST /comments/1/reactions/like']);
    },
  );

  it.each(
    [
      { change: 'a change of reaction', kind: 'like', method: 'post' },
      { change: 'taking it back', kind: 'love', method: 'delete' },
    ] as const,
  )(
    'should put the kind and every count back, with the failure toast, when $change fails',
    async ({ kind, method }) => {
      serveOwnReactions([{ id: 1, type: 'love' }]);
      const { react, reaction, reactions } = await renderCommentReaction(
        COMMENT,
      );
      server.use(
        http[method](
          COMMENT_REACTION_URL,
          () => new HttpResponse(null, { status: 500 }),
        ),
      );

      expect(await react(kind)).toBe(false);

      expect(await firstValueFrom(reaction)).toBe('love');
      expect(await firstValueFrom(reactions)).toEqual(COMMENT.reactions);
      expect(toastTexts()).toEqual([FAILED_WRITE_TOAST]);
    },
  );

  it('should refuse a press, with no write and no count step, while the own reactions are not known', async () => {
    const known = holdRequest({
      method: 'get',
      url: OWN_COMMENT_REACTIONS_URL,
    });
    const writes = recordWrites();
    const { react, reaction, reactions } = await renderStore(() =>
      useCommentReaction({
        id: COMMENT.id,
        counts: new BehaviorSubject(COMMENT.reactions),
      })
    );
    collectStates(reaction);
    await known.requested;

    const landed = await react('love');

    expect(landed).toBe(false);
    expect(await firstValueFrom(reaction)).toBeUndefined();
    expect(await firstValueFrom(reactions)).toEqual(COMMENT.reactions);
    known.release();
    await readKnown(reaction);
    await waitNegativeClaim();
    expect(writes).toEqual([]);
  });

  it('should read the own reactions again, with no write and no count step, on a press after their read failed, and react on the next', async () => {
    failOnce(OWN_COMMENT_REACTIONS_URL);
    const { react, reaction, reactions, isReadFailed, waitForQueriesIdle } =
      await renderCommentReaction(COMMENT);
    const afterFailure = {
      reaction: await firstValueFrom(reaction),
      isReadFailed: await firstValueFrom(isReadFailed),
    };
    const writes = recordWrites();

    const requests = await captureRequests(async () => {
      expect(await react('love')).toBe(false);
      await waitForQueriesIdle();
    }, { pathIncludes: '/' });

    expect(afterFailure).toEqual({ reaction: undefined, isReadFailed: true });
    expect(requests).toEqual(['GET /users/reactions/comments']);
    expect(await firstValueFrom(reactions)).toEqual(COMMENT.reactions);
    await waitNegativeClaim();
    expect(writes).toEqual([]);
    expect(await firstValueFrom(isReadFailed)).toBe(false);
    expect(await react('love')).toBe(true);
  });

  it("should show a new read's own count in place of the stepped one", async () => {
    const { react, reactions, readCounts } = await renderCommentReaction(
      COMMENT,
    );
    await react('love');

    readCounts.next(countsOf({ like: 5, love: 9 }));

    expect(await firstValueFrom(reactions)).toEqual(
      countsOf({ like: 5, love: 9 }),
    );
  });

  it('should show one kind and one set of counts in two stores of the same comment', async () => {
    serveOwnReactions([{ id: 1, type: 'love' }]);
    const first = await renderCommentReaction(COMMENT);
    serveOwnReactions([]);

    await first.react('love');

    const second = await renderCommentReaction(COMMENT);
    expect(await firstValueFrom(second.reaction)).toBeNull();
    expect(await firstValueFrom(second.reactions)).toEqual(
      countsOf({ like: 5, love: 1 }),
    );
  });

  it('should emit no counts when another comment is reacted to', async () => {
    const first = await renderCommentReaction(COMMENT);
    const second = await renderCommentReaction({ ...COMMENT, id: 2 });
    const shown = collectStates(first.reactions);

    await second.react('love');

    expect(shown).toEqual([COMMENT.reactions]);
  });

  describeKeptWrite({
    name: 'a reaction whose refetch fails',
    store: () => {
      const { reaction, isUpdating, react } = useCommentReaction({
        id: COMMENT.id,
        counts: new BehaviorSubject(COMMENT.reactions),
      });
      return {
        value: reaction,
        isUpdating,
        write: () => react('like'),
        rewrite: () => react('love'),
      };
    },
    reader: currentUserCommentReactionsQuery().queryKey,
    refetchUrl: OWN_COMMENT_REACTIONS_URL,
    invalidation: InvalidateAction.Reacted,
    rewriteUrl: COMMENT_REACTION_URL,
    values: { before: null, written: 'like', rewritten: 'love' },
  });
});
