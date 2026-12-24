import { useListLike } from '$lib/features/media-actions/stores/useListLike.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { useWaitForQueriesIdle } from '$test/beds/query/useWaitForQueriesIdle.ts';
import { collectDistinctStates } from '$test/beds/store/collectDistinctStates.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { BehaviorSubject } from 'rxjs';

// Resolves once the liked Lists read has settled, known or failed; `readCount` moves the read count.
export async function renderListLike(
  list: Pick<MediaListSummary, 'id' | 'likeCount'>,
  count = list.likeCount,
) {
  const readCount = new BehaviorSubject(count);
  const store = await renderStore(() => ({
    ...useListLike({ id: list.id, likeCount: readCount }),
    waitForQueriesIdle: useWaitForQueriesIdle(),
  }));
  collectDistinctStates(store.isLiked);
  await store.waitForQueriesIdle();

  return { ...store, readCount };
}
