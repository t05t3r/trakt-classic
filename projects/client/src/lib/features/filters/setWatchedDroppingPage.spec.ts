import { usePageParam } from '$lib/features/view-params/stores/usePageParam.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { expectOneReplace } from '$test/beds/url/expectOneReplace.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { describe, expect, it } from 'vitest';
import { setWatchedDroppingPage } from './setWatchedDroppingPage.ts';
import { useWatchedFilter } from './stores/useWatchedFilter.ts';

const PATH = UrlBuilder.discoverList({ type: 'show', kind: 'trending' });

async function renderAt(search: string) {
  openAt(`${PATH}${search}`);
  return await renderStore(() => ({
    watched: useWatchedFilter(),
    withPageDropped: usePageParam().withPageDropped,
  }));
}

describe('setWatchedDroppingPage', () => {
  it.each(
    [
      {
        search: '?show=12&page=3',
        filter: 'hide',
        next: '?show=12&hide=watched',
      },
      {
        search: '?show=12&fade=watched&page=3',
        filter: 'hide',
        next: '?show=12&hide=watched',
      },
      {
        search: '?show=12&hide=watched&page=3',
        filter: 'fade',
        next: '?show=12&fade=watched',
      },
      {
        search: '?show=12&hide=watched&page=3',
        filter: null,
        next: '?show=12',
      },
      {
        search: '?show=12&page=3',
        filter: 'fade',
        next: '?show=12&page=3&fade=watched',
      },
      {
        search: '?show=12&fade=watched&page=3',
        filter: null,
        next: '?show=12&page=3',
      },
    ] as const,
  )(
    'should replace $search with $next on setting $filter',
    async ({ search, filter, next }) => {
      const { watched, withPageDropped } = await renderAt(search);

      await setWatchedDroppingPage({ watched, withPageDropped, filter });

      expectOneReplace();
      expect(lastReplace()).toBe(`${PATH}${next}`);
    },
  );
});
