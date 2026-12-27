import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { commentRepliesQuery } from '$lib/requests/queries/comments/commentRepliesQuery.ts';
import { mediaCommentsQuery } from '$lib/requests/queries/comments/mediaCommentsQuery.ts';
import { movieStatsQuery } from '$lib/requests/queries/movies/movieStatsQuery.ts';
import { showSeasonEpisodesQuery } from '$lib/requests/queries/shows/showSeasonEpisodesQuery.ts';
import { COMMENT_REPLIES_URL } from '$mocks/data/comments/COMMENT_REPLIES_URL.ts';
import { COMMENT_URL } from '$mocks/data/comments/COMMENT_URL.ts';
import { COMMENTS_URL } from '$mocks/data/comments/COMMENTS_URL.ts';
import { REPLIED_COMMENT_ID } from '$mocks/data/comments/REPLIED_COMMENT_ID.ts';
import { REPLIED_COMMENT_REPLIES_URL } from '$mocks/data/comments/REPLIED_COMMENT_REPLIES_URL.ts';
import { FAILED_WRITE_TOAST } from '$mocks/data/media-actions/FAILED_WRITE_TOAST.ts';
import { HERETIC_ADDRESS } from '$mocks/data/movies/HERETIC_ADDRESS.ts';
import { HERETIC_COMMENTS_LIKES_URL } from '$mocks/data/movies/HERETIC_COMMENTS_LIKES_URL.ts';
import { SILO_ADDRESS } from '$mocks/data/shows/SILO_ADDRESS.ts';
import { SILO_EPISODE_ADDRESS } from '$mocks/data/shows/SILO_EPISODE_ADDRESS.ts';
import { SILO_SEASON_ADDRESS } from '$mocks/data/shows/SILO_SEASON_ADDRESS.ts';
import { SILO_SEASON_PARAMS } from '$mocks/data/shows/SILO_SEASON_PARAMS.ts';
import { mediaComment } from '$test/beds/comments/mediaComment.ts';
import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { useWaitForUnobserved } from '$test/beds/query/useWaitForUnobserved.ts';
import { waitForSuccess } from '$test/beds/query/waitForSuccess.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { commentResponse } from '$test/beds/request/commentResponse.ts';
import { recordBodies } from '$test/beds/request/recordBodies.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { HttpResponse } from 'msw';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { type CommentWriteTarget, useCommentWrite } from './useCommentWrite.ts';

const GIF = 'https://static.klipy.com/bravo.webp';
const TEXT = { text: 'I loved every minute.', isSpoiler: true };
const COMMENT = mediaComment({ id: REPLIED_COMMENT_ID });

const POST: CommentWriteTarget = {
  kind: 'post',
  title: HERETIC_ADDRESS,
  mediaId: 7,
};
const EPISODE_POST: CommentWriteTarget = {
  ...POST,
  title: SILO_EPISODE_ADDRESS,
};
const REPLY: CommentWriteTarget = { kind: 'reply', comment: COMMENT };
const EDIT: CommentWriteTarget = { kind: 'edit', comment: COMMENT };

const COMMENTS_QUERY = mediaCommentsQuery({
  target: HERETIC_ADDRESS,
  sort: 'likes',
  language: 'all',
  limit: 10,
});

const WRITES = [
  { name: 'post', target: POST, url: COMMENTS_URL, method: 'post' },
  { name: 'reply', target: REPLY, url: COMMENT_REPLIES_URL, method: 'post' },
  { name: 'edit', target: EDIT, url: COMMENT_URL, method: 'put' },
] as const;

const renderWrite = (target: CommentWriteTarget) =>
  renderStore(() => useCommentWrite(() => target));

// A movie's comments and stats, a season's episodes and a comment's replies on screen, read before the write.
async function renderBesideReads(target: CommentWriteTarget) {
  recordSearches(HERETIC_COMMENTS_LIKES_URL, []);
  recordSearches(REPLIED_COMMENT_REPLIES_URL, []);
  const { reads, send, waitForLateRequests } = await renderStore(() => ({
    ...useCommentWrite(() => target),
    waitForLateRequests: useWaitForLateRequests(),
    reads: [
      createTestBedInfiniteQuery(COMMENTS_QUERY),
      createTestBedInfiniteQuery(
        commentRepliesQuery({ id: REPLIED_COMMENT_ID, limit: 100 }),
      ),
      createTestBedQuery(movieStatsQuery(HERETIC_ADDRESS)),
      createTestBedQuery(showSeasonEpisodesQuery(SILO_SEASON_PARAMS)),
    ],
  }));
  reads.forEach((read) => collectStates<unknown>(read));
  await Promise.all(
    reads.map((read) => waitForSuccess<{ readonly isSuccess: boolean }>(read)),
  );

  return () =>
    captureRequests(async () => {
      await send(TEXT);
      await waitForLateRequests();
    });
}

describe('store: useCommentWrite', () => {
  it.each<{ title: TitleAddress }>([
    { title: HERETIC_ADDRESS },
    { title: SILO_ADDRESS },
    { title: SILO_SEASON_ADDRESS },
    { title: SILO_EPISODE_ADDRESS },
  ])('should post on a $title.type by its media id', async ({ title }) => {
    const bodies = recordBodies(COMMENTS_URL, { status: 201 });
    const { send } = await renderWrite({ kind: 'post', title, mediaId: 7 });

    await send(TEXT);

    expect(bodies).toEqual([{
      comment: TEXT.text,
      spoiler: true,
      [title.type]: { ids: { trakt: 7 } },
    }]);
  });

  it('should reply to the comment with the words and the mark alone', async () => {
    const bodies = recordBodies(REPLIED_COMMENT_REPLIES_URL, { status: 201 });
    const { send } = await renderWrite(REPLY);

    await send(TEXT);

    expect(bodies).toEqual([{ comment: TEXT.text, spoiler: true }]);
  });

  it.each([
    { name: 'no GIF of a comment without one', gif: null, sent: {} },
    { name: "a GIF's address alone", gif: GIF, sent: { gif: { url: GIF } } },
  ])('should edit with $name', async ({ gif, sent }) => {
    const bodies = recordBodies(COMMENT_URL, { method: 'put' });
    const { send } = await renderWrite({
      kind: 'edit',
      comment: { ...COMMENT, gif },
    });

    await send(TEXT);

    expect(bodies).toEqual([{ comment: TEXT.text, spoiler: true, ...sent }]);
  });

  it.each(WRITES)(
    'should give the comment a $name is answered with',
    async ({ target, url, method }) => {
      recordBodies(url, {
        method,
        answer: () => HttpResponse.json(commentResponse({ id: 9 })),
      });
      const { send } = await renderWrite(target);

      expect(await send(TEXT)).toEqual({
        landed: true,
        isMounted: true,
        answer: mediaComment({ id: 9 }),
      });
    },
  );

  it.each([
    ...WRITES.map((write) => ({
      ...write,
      status: 422,
      words: 'Comments need at least 5 words.',
    })),
    { ...WRITES[0], status: 404, words: FAILED_WRITE_TOAST },
    {
      ...WRITES[1],
      status: 404,
      words: 'This comment is no longer there.',
    },
    { ...WRITES[2], status: 404, words: FAILED_WRITE_TOAST },
    { ...WRITES[2], status: 401, words: FAILED_WRITE_TOAST },
  ])(
    'should say "$words" of a $name that ends as $status',
    async ({ target, url, method, status, words }) => {
      recordBodies(url, { method, status });
      const { send, failure } = await renderWrite(target);

      expect(await send(TEXT)).toMatchObject({ landed: false });
      expect(await firstValueFrom(failure)).toBe(words);
    },
  );

  it.each([
    {
      name: "a post, but the title's stats",
      target: POST,
      requests: ['POST /comments/', 'GET /movies/heretic-2024/stats'],
    },
    {
      name: "an episode's post, but the season's episodes",
      target: EPISODE_POST,
      requests: ['POST /comments/', 'GET /shows/silo/seasons/1'],
    },
    {
      name: 'a reply',
      target: REPLY,
      requests: ['POST /comments/1/replies'],
    },
    { name: 'an edit', target: EDIT, requests: ['PUT /comments/1/'] },
  ])('should read nothing again after $name', async ({ target, requests }) => {
    const requestsOf = await renderBesideReads(target);

    expect(await requestsOf()).toEqual(requests);
  });

  it("should have the title's comments read again when they are next shown after a post", async () => {
    const reads = recordSearches(HERETIC_COMMENTS_LIKES_URL, []);
    const store = await renderStore(() => ({
      ...useCommentWrite(() => POST),
      comments: createTestBedInfiniteQuery(COMMENTS_QUERY),
      waitForUnobserved: useWaitForUnobserved(),
      waitForLateRequests: useWaitForLateRequests(),
    }));
    const mount = store.comments.subscribe();
    await waitForSuccess(store.comments);
    await store.send(TEXT);

    mount.unsubscribe();
    await store.waitForUnobserved({ queryKey: COMMENTS_QUERY.queryKey });
    collectStates(store.comments);
    await store.waitForLateRequests();

    expect(reads).toHaveLength(2);
  });

  describe('accepted with no answer it can read', () => {
    it.each([
      {
        ...WRITES[0],
        read: "the title's comments",
        requests: [
          'POST /comments/',
          'GET /movies/heretic-2024/comments/likes',
          'GET /movies/heretic-2024/stats',
        ],
      },
      {
        ...WRITES[1],
        read: "the comment's replies",
        requests: ['POST /comments/1/replies', 'GET /comments/1/replies'],
      },
    ])(
      'should read $read again after a $name',
      async ({ target, url, method, requests }) => {
        recordBodies(url, { method, status: 201 });
        const requestsOf = await renderBesideReads(target);

        expect((await requestsOf()).toSorted()).toEqual(requests.toSorted());
      },
    );

    it.each([
      { name: 'older', updatedAt: new Date('2024-11-08T06:21:26.000Z') },
      { name: 'ahead of the clock', updatedAt: new Date('2099-01-01') },
    ])(
      'should give an edit of a comment $name the text sent, as its latest version',
      async ({ updatedAt }) => {
        recordBodies(COMMENT_URL, { method: 'put' });
        const comment = { ...COMMENT, updatedAt };
        const { send } = await renderWrite({ kind: 'edit', comment });

        const { landed, answer } = await send(TEXT);

        expect(landed).toBe(true);
        expect(answer).toEqual({
          ...comment,
          comment: TEXT.text,
          isSpoiler: true,
          updatedAt: expect.any(Date),
        });
        expect(answer?.updatedAt.getTime()).toBeGreaterThan(
          updatedAt.getTime(),
        );
      },
    );

    it('should give a failed edit no text', async () => {
      recordBodies(COMMENT_URL, { method: 'put', status: 500 });
      const { send } = await renderWrite(EDIT);

      expect((await send(TEXT)).answer).toBeUndefined();
    });
  });
});
