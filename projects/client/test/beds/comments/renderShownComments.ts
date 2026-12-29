import { HERETIC_COMMENTS_LIKES_URL } from '$mocks/data/movies/HERETIC_COMMENTS_LIKES_URL.ts';
import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { useWaitForUnobserved } from '$test/beds/query/useWaitForUnobserved.ts';
import { waitForSuccess } from '$test/beds/query/waitForSuccess.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { onTestFinished } from 'vitest';
import { HERETIC_COMMENTS_QUERY } from './HERETIC_COMMENTS_QUERY.ts';

// A store beside Heretic's comments on screen, read once before it writes.
export async function renderShownComments<T extends object>(useStore: () => T) {
  const reads = recordSearches(HERETIC_COMMENTS_LIKES_URL, []);
  const { store, comments, waitForLateRequests, waitForUnobserved } =
    await renderStore(() => ({
      store: useStore(),
      comments: createTestBedInfiniteQuery(HERETIC_COMMENTS_QUERY),
      waitForLateRequests: useWaitForLateRequests(),
      waitForUnobserved: useWaitForUnobserved(),
    }));
  const mount = comments.subscribe();
  onTestFinished(() => mount.unsubscribe());
  await waitForSuccess(comments);

  const showAgain = async () => {
    mount.unsubscribe();
    await waitForUnobserved({ queryKey: HERETIC_COMMENTS_QUERY.queryKey });
    collectStates(comments);
  };
  const readsWhenShownAgain = async () => {
    await showAgain();
    await waitForLateRequests();
    return reads.length;
  };

  return {
    ...store,
    reads,
    waitForLateRequests,
    showAgain,
    readsWhenShownAgain,
  };
}
