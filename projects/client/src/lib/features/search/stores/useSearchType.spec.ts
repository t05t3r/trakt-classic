import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import type { Pathname } from '$app/types';
import type { SearchType } from '$lib/requests/models/SearchType.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { tick } from 'svelte';
import { describe, expect, it } from 'vitest';
import { useSearchType } from './useSearchType.ts';

describe('store: useSearchType', () => {
  it('should start as Shows & Movies away from a results page', async () => {
    openAt('/shows/silo');
    const { type } = await renderStore(useSearchType);

    expect(await readKnown(type)).toBe('media');
  });

  it.each(
    [
      { path: '/search?query=silo', shown: 'media' },
      { path: '/search/shows?query=silo', shown: 'shows' },
      { path: '/search/lists?query=silo&type=official', shown: 'lists' },
    ] as const,
  )("should start as $path's type, with no other one before it", async (
    { path, shown },
  ) => {
    openAt(path);
    const { type } = await renderStore(useSearchType);

    expect(collectStates(type)).toEqual([shown]);
  });

  describe('after a pick', () => {
    async function renderPicked(picked: SearchType) {
      followNavigations('/search/shows', '?query=silo');
      const { type, setType } = await renderStore(useSearchType);
      setType(picked);
      return type;
    }

    async function land(path: Pathname) {
      await goto(resolve(path));
      await tick();
    }

    it('should hold the pick', async () => {
      const type = await renderPicked('people');
      await tick();

      expect(await readKnown(type)).toBe('people');
    });

    it.each(
      [
        {
          change: "another type's page",
          path: '/search/movies?query=silo',
          shown: 'movies',
        },
        {
          change: 'the default page',
          path: '/search?query=silo',
          shown: 'media',
        },
        {
          change: 'a new term',
          path: '/search/shows?query=dune',
          shown: 'shows',
        },
        {
          change: 'page 2',
          path: '/search/shows?query=silo&page=2',
          shown: 'shows',
        },
      ] as const,
    )(
      "should take the page's type again once a navigation lands on $change",
      async ({ path, shown }) => {
        const type = await renderPicked('people');

        await land(path);

        expect(await readKnown(type)).toBe(shown);
      },
    );

    it('should keep the type once a navigation leaves the results', async () => {
      const type = await renderPicked('people');

      await land('/dashboard');

      expect(await readKnown(type)).toBe('people');
    });
  });
});
