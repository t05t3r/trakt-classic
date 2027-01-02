import { useUser } from '#lib/features/auth/stores/useUser.ts';
import { useInvalidator } from '#lib/features/query/useInvalidator.ts';
import { COMMENT_REPLIES_KEY } from '#lib/requests/queries/comments/COMMENT_REPLIES_KEY.ts';
import { MEDIA_COMMENTS_KEY } from '#lib/requests/queries/comments/MEDIA_COMMENTS_KEY.ts';
import type { TitleAddress } from '#lib/requests/models/TitleAddress.ts';
import { COMMENTS_URL } from '#mocks/data/comments/COMMENTS_URL.ts';
import { REPLIED_COMMENT_ID } from '#mocks/data/comments/REPLIED_COMMENT_ID.ts';
import { REPLIED_COMMENT_REPLIES_URL } from '#mocks/data/comments/REPLIED_COMMENT_REPLIES_URL.ts';
import { HERETIC_ADDRESS } from '#mocks/data/movies/HERETIC_ADDRESS.ts';
import { HERETIC_COMMENTS_LIKES_URL } from '#mocks/data/movies/HERETIC_COMMENTS_LIKES_URL.ts';
import { ExtendedUserSettingsMappedMock } from '#mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { SILO_ADDRESS } from '#mocks/data/shows/SILO_ADDRESS.ts';
import { noContent } from '#mocks/noContent.ts';
import { answerNewComment } from '#test/beds/comments/answerNewComment.ts';
import { replyFigureOf } from '#test/beds/comments/replyFigureOf.ts';
import { useRemoveById } from '#test/beds/comments/useRemoveById.ts';
import { nextOf } from '#test/beds/query/nextOf.ts';
import { useWaitForLateRequests } from '#test/beds/query/useWaitForLateRequests.ts';
import { commentResponses } from '#test/beds/request/commentResponses.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { holdResponse } from '#test/beds/request/holdResponse.ts';
import { pagedResponse } from '#test/beds/request/pagedResponse.ts';
import { recordBodies } from '#test/beds/request/recordBodies.ts';
import { recordSearches } from '#test/beds/request/recordSearches.ts';
import { collectDistinctStates } from '#test/beds/store/collectDistinctStates.ts';
import { collectStates } from '#test/beds/store/collectStates.ts';
import { idsOf } from '#test/beds/store/idsOf.ts';
import { readKnown } from '#test/beds/store/readKnown.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { HttpResponse } from 'msw';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { useCommentReplies } from './useCommentReplies.ts';
import { useComments } from './useComments.ts';
import { useCommentsPage } from './useCommentsPage.ts';
import { useWrittenComment } from './useWrittenComment.ts';

const TEXT = { text: 'I loved every minute.', isSpoiler: false };
const NEW_ID = 9;
const PARENT = { id: REPLIED_COMMENT_ID, replyCount: 2 };

// What Trakt's answer leaves out of its author.
const { name, avatar, isVip, isDirector } = ExtendedUserSettingsMappedMock;
const VIEWER = { name, avatar, isVip, isDirector };

const answerNew = answerNewComment({ id: NEW_ID });

const servePost = () => recordBodies(COMMENTS_URL, { answer: answerNew });
const serveReply = () =>
  recordBodies(REPLIED_COMMENT_REPLIES_URL, { answer: answerNew });

// A title's comments beside the form of a new one.
async function renderPost(title: TitleAddress = HERETIC_ADDRESS) {
  const store = await renderStore(() => ({
    ...useWrittenComment(() => ({ kind: 'post', title, mediaId: 7 })),
    ...useInvalidator(),
    comments: useComments({
      target: HERETIC_ADDRESS,
      sort: 'likes',
      language: 'all',
      max: 10,
      hasNone: () => false,
    }),
    commentsPage: useCommentsPage(HERETIC_ADDRESS).read({
      sort: { by: 'popular', how: 'desc' },
      language: 'all',
      page: 1,
    }),
    remove: useRemoveById(),
    waitForLateRequests: useWaitForLateRequests(),
    settings: useUser().settings,
  }));
  // The form opens only once the settings are known.
  await readKnown(store.settings);
  // Holds the read open, as a mounted block would.
  collectStates(store.comments);

  return {
    ...store,
    shown: async () => idsOf((await nextOf(store.comments, 'ready')).data),
  };
}

// A comment's thread beside the form of a reply to it.
async function renderReply() {
  const store = await renderStore(() => ({
    ...useWrittenComment(() => ({ kind: 'reply', comment: PARENT })),
    ...useInvalidator(),
    replies: useCommentReplies(REPLIED_COMMENT_ID),
    remove: useRemoveById({ parent: () => PARENT }),
    waitForLateRequests: useWaitForLateRequests(),
    settings: useUser().settings,
  }));
  // The form opens only once the settings are known.
  await readKnown(store.settings);
  collectStates(store.replies);

  return {
    ...store,
    shown: async () => idsOf((await nextOf(store.replies, 'ready')).data),
    figures: collectDistinctStates(replyFigureOf(PARENT)),
  };
}

describe('store: useWrittenComment', () => {
  describe('for a new comment', () => {
    it('should show it first over a read older than the post', async () => {
      recordSearches(HERETIC_COMMENTS_LIKES_URL, commentResponses(1, 2));
      servePost();
      const { shown, send } = await renderPost();
      expect(await shown()).toEqual([1, 2]);

      await send(TEXT);

      expect(await shown()).toEqual([NEW_ID, 1, 2]);
    });

    it("should show it under the viewer's own name, avatar and tier", async () => {
      recordSearches(HERETIC_COMMENTS_LIKES_URL, []);
      servePost();
      const { comments, send } = await renderPost();
      await nextOf(comments, 'empty');

      await send(TEXT);

      expect((await nextOf(comments, 'ready')).data.at(0)?.user).toMatchObject(
        VIEWER,
      );
    });

    it("should step the page's own number by one", async () => {
      holdRequest({
        method: 'get',
        url: HERETIC_COMMENTS_LIKES_URL,
        answer: () =>
          pagedResponse({
            body: commentResponses(1, 2),
            page: 1,
            itemCount: 2,
          }),
      }).release();
      servePost();
      const { shown, send, commentsPage } = await renderPost();
      await shown();

      await send(TEXT);

      expect((await firstValueFrom(commentsPage)).meta?.itemCount).toBe(3);
    });

    it.each([
      { name: 'no comments', answer: [] },
      {
        name: 'no content',
        answer: noContent,
      },
    ])('should show it over an older read with $name', async ({ answer }) => {
      recordSearches(HERETIC_COMMENTS_LIKES_URL, answer);
      servePost();
      const { comments, shown, send } = await renderPost();
      await nextOf(comments, 'empty');

      await send(TEXT);

      expect(await shown()).toEqual([NEW_ID]);
    });

    it('should show it first over a read on its way when the post was sent', async () => {
      const read = holdRequest({
        method: 'get',
        url: HERETIC_COMMENTS_LIKES_URL,
        answer: () => HttpResponse.json(commentResponses(1)),
      });
      servePost();
      const { shown, send } = await renderPost();
      await read.requested;

      await send(TEXT);
      read.release();

      expect(await shown()).toEqual([NEW_ID, 1]);
    });

    it('should show it first over a read asked for while the post was sent', async () => {
      recordSearches(HERETIC_COMMENTS_LIKES_URL, commentResponses(1));
      const post = holdResponse(answerNew);
      recordBodies(COMMENTS_URL, { answer: post.answer });
      const { shown, send, readAgain, waitForLateRequests } =
        await renderPost();
      await shown();
      const sent = send(TEXT);
      await post.requested;

      readAgain(MEDIA_COMMENTS_KEY);
      await waitForLateRequests();
      post.release();
      await sent;

      expect(await shown()).toEqual([NEW_ID, 1]);
    });

    it.each([
      { name: 'its own order', ids: [1, NEW_ID, 2] },
      { name: 'a list without it', ids: [1, 2] },
    ])('should give a newer read $name', async ({ ids }) => {
      recordSearches(HERETIC_COMMENTS_LIKES_URL, commentResponses(1, 2));
      servePost();
      const { shown, send, readAgain, waitForLateRequests } =
        await renderPost();
      await shown();
      await send(TEXT);

      recordSearches(HERETIC_COMMENTS_LIKES_URL, commentResponses(...ids));
      readAgain(MEDIA_COMMENTS_KEY);
      await waitForLateRequests();

      expect(await shown()).toEqual(ids);
    });

    it('should give a newer read with no comments its empty state', async () => {
      recordSearches(HERETIC_COMMENTS_LIKES_URL, commentResponses(1));
      servePost();
      const { comments, shown, send, readAgain, waitForLateRequests } =
        await renderPost();
      await shown();
      await send(TEXT);

      recordSearches(HERETIC_COMMENTS_LIKES_URL, []);
      readAgain(MEDIA_COMMENTS_KEY);
      await waitForLateRequests();

      expect(await firstValueFrom(comments)).toEqual({ kind: 'empty' });
    });

    it('should leave it out once it is deleted', async () => {
      recordSearches(HERETIC_COMMENTS_LIKES_URL, commentResponses(1));
      servePost();
      const { shown, send, remove } = await renderPost();
      await shown();
      await send(TEXT);

      await remove(NEW_ID);

      expect(await shown()).toEqual([1]);
    });

    it("should leave another title's comments as they are", async () => {
      recordSearches(HERETIC_COMMENTS_LIKES_URL, commentResponses(1));
      servePost();
      const { shown, send } = await renderPost(SILO_ADDRESS);
      await shown();

      await send(TEXT);

      expect(await shown()).toEqual([1]);
    });

    it('should show nothing of a post that failed', async () => {
      recordSearches(HERETIC_COMMENTS_LIKES_URL, commentResponses(1));
      recordBodies(COMMENTS_URL, { status: 422 });
      const { shown, send } = await renderPost();
      await shown();

      await send(TEXT);

      expect(await shown()).toEqual([1]);
    });
  });

  describe('for a reply', () => {
    it('should show it last, and step the replies figure up by one', async () => {
      recordSearches(REPLIED_COMMENT_REPLIES_URL, commentResponses(2, 3));
      serveReply();
      const { replies, shown, send, figures } = await renderReply();
      expect(await shown()).toEqual([2, 3]);

      await send(TEXT);

      expect(await shown()).toEqual([2, 3, NEW_ID]);
      const { data } = await nextOf(replies, 'ready');
      expect(data.at(-1)?.user).toMatchObject(VIEWER);
      expect(figures).toEqual([2, 3]);
    });

    it('should show it in a thread read as empty', async () => {
      recordSearches(REPLIED_COMMENT_REPLIES_URL, []);
      serveReply();
      const { replies, shown, send } = await renderReply();
      await nextOf(replies, 'empty');

      await send(TEXT);

      expect(await shown()).toEqual([NEW_ID]);
    });

    it.each([
      { name: 'stay last over a newer read without it', read: [2, 4] },
      { name: 'stand where a newer read holds it', read: [NEW_ID, 4] },
    ])('should $name', async ({ read }) => {
      recordSearches(REPLIED_COMMENT_REPLIES_URL, commentResponses(2));
      serveReply();
      const { shown, send, readAgain, waitForLateRequests } =
        await renderReply();
      await shown();
      await send(TEXT);

      recordSearches(REPLIED_COMMENT_REPLIES_URL, commentResponses(...read));
      readAgain(COMMENT_REPLIES_KEY);
      await waitForLateRequests();

      expect(await shown()).toEqual([...new Set([...read, NEW_ID])]);
    });

    it('should leave it out once it is deleted, the figure back down', async () => {
      recordSearches(REPLIED_COMMENT_REPLIES_URL, commentResponses(2, 3));
      serveReply();
      const { shown, send, remove, figures } = await renderReply();
      await shown();
      await send(TEXT);

      await remove(NEW_ID);

      expect(await shown()).toEqual([2, 3]);
      expect(figures).toEqual([2, 3, 2]);
    });

    it('should step the figure for an answer it cannot read too', async () => {
      recordSearches(REPLIED_COMMENT_REPLIES_URL, commentResponses(2, 3));
      recordBodies(REPLIED_COMMENT_REPLIES_URL, { status: 201 });
      const { send, figures } = await renderReply();

      await send(TEXT);

      expect(figures).toEqual([2, 3]);
    });

    it('should step no figure for a reply that failed', async () => {
      recordSearches(REPLIED_COMMENT_REPLIES_URL, commentResponses(2, 3));
      recordBodies(REPLIED_COMMENT_REPLIES_URL, { status: 404 });
      const { send, figures } = await renderReply();

      await send(TEXT);

      expect(figures).toEqual([2]);
    });
  });
});
