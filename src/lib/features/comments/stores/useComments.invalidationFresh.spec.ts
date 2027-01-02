import { HERETIC_ADDRESS } from '#mocks/data/movies/HERETIC_ADDRESS.ts';
import { HERETIC_COMMENTS_LIKES_URL } from '#mocks/data/movies/HERETIC_COMMENTS_LIKES_URL.ts';
import { ageLoadedData } from '#test/beds/query/ageLoadedData.ts';
import { nextOf } from '#test/beds/query/nextOf.ts';
import { useWaitForLateRequests } from '#test/beds/query/useWaitForLateRequests.ts';
import { commentPage } from '#test/beds/request/commentPage.ts';
import { recordSearches } from '#test/beds/request/recordSearches.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { describe, expect, it } from 'vitest';
import { useComments, type UseCommentsParams } from './useComments.ts';

const PARAMS: UseCommentsParams = {
  target: HERETIC_ADDRESS,
  sort: 'likes',
  language: 'en',
  max: 10,
  hasNone: () => false,
};

// The invalidation hook fires once per query id per module, so this probe needs a module where it has seen none.
describe('store: useComments, invalidation hook on a fresh module', () => {
  it('should not refetch page one for a second reader on data loaded 31 s ago', async () => {
    const searches = recordSearches(
      HERETIC_COMMENTS_LIKES_URL,
      commentPage({ page: 1 }),
    );
    const { first, second, waitForLateRequests } = await renderStore(() => ({
      first: useComments(PARAMS),
      second: useComments(PARAMS),
      waitForLateRequests: useWaitForLateRequests(),
    }));
    await nextOf(first, 'ready');
    ageLoadedData();

    await nextOf(second, 'ready');
    await waitForLateRequests();

    expect(searches.map((search) => search.get('page'))).toEqual(['1']);
  });
});
