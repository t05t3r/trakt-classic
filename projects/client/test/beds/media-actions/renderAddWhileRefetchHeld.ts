import { useWatched } from '$lib/features/media-actions/stores/useWatched.ts';
import { OTHER_UNWATCHED_MOVIE } from '$mocks/data/media-actions/OTHER_UNWATCHED_MOVIE.ts';
import { UNWATCHED_MOVIE } from '$mocks/data/media-actions/UNWATCHED_MOVIE.ts';
import { WatchedMoviesResponseMock } from '$mocks/data/users/response/WatchedMoviesResponseMock.ts';
import { WATCHED_MOVIES_URL } from '$mocks/data/users/WATCHED_MOVIES_URL.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { pagedResponse } from '$test/beds/request/pagedResponse.ts';
import { renderSettledHistory } from '$test/beds/store/renderSettledHistory.ts';
import { firstValueFrom } from 'rxjs';

// Resolves to the act: add one movie, add the other while the first write's refetch is held, then land both.
export async function renderAddWhileRefetchHeld() {
  const { first, other, history, waitForLateRequests } =
    await renderSettledHistory(
      () => ({
        first: useWatched(UNWATCHED_MOVIE),
        other: useWatched(OTHER_UNWATCHED_MOVIE),
        waitForLateRequests: useWaitForLateRequests(),
      }),
    );
  const movies = holdRequest({
    method: 'get',
    url: WATCHED_MOVIES_URL,
    answer: () => pagedResponse({ body: WatchedMoviesResponseMock }),
  });

  // Resolves to the history read while the refetch is held.
  return async () => {
    const write = first.add();
    await movies.requested;
    const historyWhileHeld = await firstValueFrom(history);
    await other.add();
    movies.release();
    await write;
    await waitForLateRequests();

    return historyWhileHeld;
  };
}
