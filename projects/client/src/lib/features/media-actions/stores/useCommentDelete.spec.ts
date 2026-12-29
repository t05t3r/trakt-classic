import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { episodeStatsQuery } from '$lib/requests/queries/episode/episodeStatsQuery.ts';
import { movieStatsQuery } from '$lib/requests/queries/movies/movieStatsQuery.ts';
import { showSeasonEpisodesQuery } from '$lib/requests/queries/shows/showSeasonEpisodesQuery.ts';
import { showSeasonStatsQuery } from '$lib/requests/queries/shows/showSeasonStatsQuery.ts';
import { showStatsQuery } from '$lib/requests/queries/shows/showStatsQuery.ts';
import { FAILED_WRITE_TOAST } from '$mocks/data/media-actions/FAILED_WRITE_TOAST.ts';
import { HERETIC_STATS_URL } from '$mocks/data/movies/HERETIC_STATS_URL.ts';
import { HERETIC_ADDRESS } from '$mocks/data/movies/HERETIC_ADDRESS.ts';
import { SILO_ADDRESS } from '$mocks/data/shows/SILO_ADDRESS.ts';
import { SILO_EPISODE_ADDRESS } from '$mocks/data/shows/SILO_EPISODE_ADDRESS.ts';
import { SILO_SEASON_ADDRESS } from '$mocks/data/shows/SILO_SEASON_ADDRESS.ts';
import { SILO_SEASON_PARAMS } from '$mocks/data/shows/SILO_SEASON_PARAMS.ts';
import { mediaComment } from '$test/beds/comments/mediaComment.ts';
import { renderShownComments } from '$test/beds/comments/renderShownComments.ts';
import { toastMessages } from '$test/beds/feedback/toastMessages.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { waitForSuccess } from '$test/beds/query/waitForSuccess.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { holdCommentDelete } from '$test/beds/request/holdCommentDelete.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { serveDevs } from '$test/beds/summary/serveDevs.ts';
import { waitFor } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { useCommentDelete } from './useCommentDelete.ts';

const TOP_COMMENT = mediaComment({ id: 1 });
const REPLY = { ...mediaComment({ id: 2 }), parentId: TOP_COMMENT.id };

// Every title's stats and three seasons' episodes, on screen at once, read before the delete.
async function renderCounts() {
  serveDevs([]);
  const { counts, waitForLateRequests, remove } = await renderStore(() => ({
    ...useCommentDelete(),
    waitForLateRequests: useWaitForLateRequests(),
    counts: [
      createTestBedQuery(movieStatsQuery(HERETIC_ADDRESS)),
      createTestBedQuery(showStatsQuery(SILO_ADDRESS)),
      createTestBedQuery(showSeasonStatsQuery(SILO_SEASON_ADDRESS)),
      createTestBedQuery(episodeStatsQuery(SILO_EPISODE_ADDRESS)),
      createTestBedQuery(showSeasonEpisodesQuery(SILO_SEASON_PARAMS)),
      createTestBedQuery(
        showSeasonEpisodesQuery({ ...SILO_SEASON_PARAMS, season: 2 }),
      ),
      createTestBedQuery(
        showSeasonEpisodesQuery({ slug: 'devs', season: 1 }),
      ),
    ],
  }));
  counts.forEach((query) => collectStates<unknown>(query));
  await Promise.all(
    counts.map((query) =>
      waitForSuccess<{ readonly isSuccess: boolean }>(query)
    ),
  );

  return (args: Parameters<typeof remove>[0]) =>
    captureRequests(async () => {
      await remove(args);
      await waitForLateRequests();
    });
}

describe('store: useCommentDelete', () => {
  it.each<{ title: TitleAddress; name: string; reads: string[] }>([
    {
      title: HERETIC_ADDRESS,
      name: 'a movie',
      reads: ['GET /movies/heretic-2024/stats'],
    },
    {
      title: SILO_ADDRESS,
      name: 'a show',
      reads: ['GET /shows/silo/stats'],
    },
    {
      title: SILO_SEASON_ADDRESS,
      name: 'a season',
      reads: ['GET /shows/silo/seasons/1/stats'],
    },
    {
      title: SILO_EPISODE_ADDRESS,
      name: 'an episode',
      reads: [
        'GET /shows/silo/seasons/1/episodes/1/stats',
        'GET /shows/silo/seasons/1',
      ],
    },
  ])(
    "should read again only what counts the comments of $name, after a top comment's delete",
    async ({ title, reads }) => {
      const requestsOf = await renderCounts();

      expect(await requestsOf({ comment: TOP_COMMENT, title })).toEqual([
        'DELETE /comments/1/',
        ...reads,
      ]);
    },
  );

  it.each<{ title: TitleAddress; name: string }>([
    { title: HERETIC_ADDRESS, name: 'a movie' },
    { title: SILO_EPISODE_ADDRESS, name: 'an episode' },
  ])(
    "should read no count again after a reply's delete on $name",
    async ({ title }) => {
      const requestsOf = await renderCounts();

      expect(await requestsOf({ comment: REPLY, title }))
        .toEqual(['DELETE /comments/2/']);
    },
  );

  it("should read the title's comments again only when they are next shown, after a top comment's delete", async () => {
    const { remove, waitForLateRequests, reads, readsWhenShownAgain } =
      await renderShownComments(useCommentDelete);

    expect(await remove({ comment: TOP_COMMENT, title: HERETIC_ADDRESS }))
      .toBe(true);
    await waitForLateRequests();
    expect(reads).toHaveLength(1);

    expect(await readsWhenShownAgain()).toBe(2);
  });

  it('should have the comments read again already while the stats are still read', async () => {
    const { remove, stats, reads, showAgain } = await renderShownComments(
      () => ({
        ...useCommentDelete(),
        stats: createTestBedQuery(movieStatsQuery(HERETIC_ADDRESS)),
      }),
    );
    collectStates(stats);
    await waitForSuccess(stats);
    const { requested, release } = holdRequest({
      method: 'get',
      url: HERETIC_STATS_URL,
    });

    const removed = remove({ comment: TOP_COMMENT, title: HERETIC_ADDRESS });
    await requested;
    await showAgain();
    await waitFor(() => expect(reads).toHaveLength(2));

    release();
    expect(await removed).toBe(true);
  });

  it.each([
    { name: "a reply's delete", comment: REPLY, status: 204 },
    { name: 'a delete that failed', comment: TOP_COMMENT, status: 409 },
  ])(
    "should keep the title's comments as read after $name",
    async ({ comment, status }) => {
      holdCommentDelete(status).release();
      const { remove, readsWhenShownAgain } = await renderShownComments(
        useCommentDelete,
      );

      await remove({ comment, title: HERETIC_ADDRESS });

      expect(await readsWhenShownAgain()).toBe(1);
    },
  );

  it.each([
    {
      status: 409,
      words: "Comments older than two weeks with replies can't be deleted.",
    },
    { status: 500, words: FAILED_WRITE_TOAST },
  ])(
    'should say why a delete answered with a $status failed',
    async ({ status, words }) => {
      holdCommentDelete(status).release();
      const { remove } = await renderStore(useCommentDelete);

      expect(await remove({ comment: TOP_COMMENT, title: HERETIC_ADDRESS }))
        .toBe(false);

      expect(await toastMessages()).toEqual([words]);
    },
  );

  it('should send one delete for two presses', async () => {
    const { requested, release } = holdCommentDelete();
    const { remove } = await renderStore(useCommentDelete);
    const args = { comment: TOP_COMMENT, title: HERETIC_ADDRESS };

    const first = remove(args);
    await requested;
    expect(await remove(args)).toBe(false);

    release();
    expect(await first).toBe(true);
  });
});
