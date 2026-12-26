import type { DirectCommentTarget } from '$lib/requests/models/DirectCommentTarget.ts';
import { HERETIC_COMMENTS_TARGET } from '$mocks/data/comments/HERETIC_COMMENTS_TARGET.ts';
import { SILO_COMMENTS_TARGET } from '$mocks/data/comments/SILO_COMMENTS_TARGET.ts';
import { SILO_EPISODE_COMMENTS_TARGET } from '$mocks/data/comments/SILO_EPISODE_COMMENTS_TARGET.ts';
import { SILO_SEASON_COMMENTS_TARGET } from '$mocks/data/comments/SILO_SEASON_COMMENTS_TARGET.ts';
import { HERETIC_COMMENTS_LIKES_URL } from '$mocks/data/movies/HERETIC_COMMENTS_LIKES_URL.ts';
import { HERETIC_COMMENTS_URL } from '$mocks/data/movies/HERETIC_COMMENTS_URL.ts';
import { SILO_COMMENTS_URL } from '$mocks/data/shows/SILO_COMMENTS_URL.ts';
import { SILO_EPISODE_COMMENTS_URL } from '$mocks/data/shows/SILO_EPISODE_COMMENTS_URL.ts';
import { SILO_SEASON_COMMENTS_URL } from '$mocks/data/shows/SILO_SEASON_COMMENTS_URL.ts';
import { server } from '$mocks/server.ts';
import { kindsOf } from '$test/beds/query/kindsOf.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { commentPage } from '$test/beds/request/commentPage.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { idsOf } from '$test/beds/store/idsOf.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';
import { useComments, type UseCommentsParams } from './useComments.ts';

async function readComments(params: Partial<UseCommentsParams> = {}) {
  const store = await renderStore(() => ({
    status: useComments({
      target: HERETIC_COMMENTS_TARGET,
      sort: 'likes',
      language: 'en',
      ...params,
    }),
    waitForLateRequests: useWaitForLateRequests(),
  }));
  // Holds the read open, as a mounted block would.
  return { ...store, kinds: kindsOf(store.status) };
}

describe('store: useComments', () => {
  it('should read all ten of the first page', async () => {
    recordSearches(HERETIC_COMMENTS_LIKES_URL, commentPage({ page: 1 }));
    const { status } = await readComments();

    expect(idsOf((await nextOf(status, 'ready')).data))
      .toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it.each(
    [
      { target: HERETIC_COMMENTS_TARGET, url: HERETIC_COMMENTS_URL },
      { target: SILO_COMMENTS_TARGET, url: SILO_COMMENTS_URL },
      {
        target: SILO_SEASON_COMMENTS_TARGET,
        url: SILO_SEASON_COMMENTS_URL,
      },
      {
        target: SILO_EPISODE_COMMENTS_TARGET,
        url: SILO_EPISODE_COMMENTS_URL,
      },
    ] satisfies ReadonlyArray<{ target: DirectCommentTarget; url: string }>,
  )(
    "should read a $target.type's first page of ten from its own route",
    async ({ target, url }) => {
      const searches = recordSearches(`${url}/likes`, commentPage({ page: 1 }));
      const { status, waitForLateRequests } = await readComments({ target });

      await nextOf(status, 'ready');
      await waitForLateRequests();

      expect(searches.map((search) => Object.fromEntries(search))).toEqual([
        {
          extended: 'images,reactions',
          language: 'en',
          limit: '10',
          page: '1',
        },
      ]);
    },
  );

  it.each(
    [
      { language: 'fr', sent: 'fr' },
      { language: 'all', sent: null },
    ] as const,
  )('should send $sent as the language of $language', async (
    { language, sent },
  ) => {
    const searches = recordSearches(
      HERETIC_COMMENTS_LIKES_URL,
      commentPage({ page: 1 }),
    );
    const { status } = await readComments({ language });

    await nextOf(status, 'ready');

    expect(searches.map((search) => search.get('language'))).toEqual([sent]);
  });

  it('should read the newest from their own route and leave the most liked unasked', async () => {
    const likes = recordSearches(
      HERETIC_COMMENTS_LIKES_URL,
      commentPage({ page: 1 }),
    );
    const newest = recordSearches(
      `${HERETIC_COMMENTS_URL}/newest`,
      commentPage({ page: 1 }),
    );
    const { status, waitForLateRequests } = await readComments({
      sort: 'newest',
    });

    await nextOf(status, 'ready');
    await waitForLateRequests();

    expect(newest).toHaveLength(1);
    expect(likes).toEqual([]);
  });

  it('should read no comments as empty', async () => {
    recordSearches(HERETIC_COMMENTS_LIKES_URL, []);
    const { status } = await readComments();

    expect(await nextOf(status, 'empty')).toEqual({ kind: 'empty' });
  });

  it('should read a failure as an error whose retry loads the comments', async () => {
    server.use(http.get(HERETIC_COMMENTS_LIKES_URL, notFound));
    const { status, kinds } = await readComments();
    const failed = await nextOf(status, 'error');

    recordSearches(HERETIC_COMMENTS_LIKES_URL, commentPage({ page: 1 }));
    failed.retry();
    await nextOf(status, 'ready');

    expect(kinds).toEqual(['loading', 'error', 'loading', 'ready']);
  });
});
