import { SILO_EPISODE } from '$mocks/data/media-actions/SILO_EPISODE.ts';
import { WatchedShowsMinimalResponseMock } from '$mocks/data/users/response/WatchedShowsMinimalResponseMock.ts';
import { WATCHED_SHOWS_URL } from '$mocks/data/users/WATCHED_SHOWS_URL.ts';
import { renderAddWhileRefetchHeld } from '$test/beds/media-actions/renderAddWhileRefetchHeld.ts';
import { ageLoadedData } from '$test/beds/query/ageLoadedData.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { renderSettledHistory } from '$test/beds/store/renderSettledHistory.ts';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { useWatched } from './useWatched.ts';

// The invalidation hook fires once per query id per module, so its probes keep their own file.
describe('store: useWatched, invalidation hook', () => {
  it('should read the history known and post a following add once a write on data 31 s old settles, refetching once per write', async () => {
    servePaged({
      url: WATCHED_SHOWS_URL,
      body: WatchedShowsMinimalResponseMock,
    });
    const { episode, history, waitForLateRequests } =
      await renderSettledHistory(
        () => ({
          episode: useWatched(SILO_EPISODE),
          waitForLateRequests: useWaitForLateRequests(),
        }),
      );
    ageLoadedData();

    const requests = await captureRequests(async () => {
      await episode.add();
      expect(await firstValueFrom(history)).not.toBeNull();
      await episode.add();
      await waitForLateRequests();
    });

    expect(requests).toEqual([
      'POST /sync/history',
      'GET /users/me/watched/shows',
      'POST /sync/history',
      'GET /users/me/watched/shows',
    ]);
  });

  it('should refuse another add while the refetch of a write on data 31 s old is held', async () => {
    const addWhileHeld = await renderAddWhileRefetchHeld();
    ageLoadedData();

    const requests = await captureRequests(async () => {
      expect(await addWhileHeld()).toBeNull();
    });

    expect(requests).toEqual([
      'POST /sync/history',
      'GET /users/me/watched/movies',
    ]);
  });
});
