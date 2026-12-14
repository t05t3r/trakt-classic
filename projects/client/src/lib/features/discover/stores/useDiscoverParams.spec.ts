import { goto } from '$app/navigation';
import type { DiscoverView } from '$lib/requests/models/DiscoverPeriod.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { WATCHED_WEEKLY } from '$mocks/data/discover/WATCHED_WEEKLY.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { expectOneReplace } from '$test/beds/url/expectOneReplace.ts';
import { lastPush } from '$test/beds/url/lastPush.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { describe, expect, it } from 'vitest';
import { useDiscoverParams } from './useDiscoverParams.ts';

const TRENDING: DiscoverView = { type: 'show', kind: 'trending' };

// The page hands its view on, so the store gets what the URL shows.
function renderAt(view: DiscoverView, search = '') {
  openAt(`${UrlBuilder.discoverList(view)}${search}`);
  return renderStore(() => useDiscoverParams(valueObservable(view)));
}

describe('store: useDiscoverParams', () => {
  it('should read the page', async () => {
    const { page } = await renderAt(TRENDING, '?page=3');

    expect(await readKnown(page)).toBe(3);
  });

  it('should read the eye', async () => {
    const { watched } = await renderAt(TRENDING, '?fade=watched');

    expect(await readKnown(watched)).toBe('fade');
  });

  it.each([
    { search: '?fade=watched', hides: false },
    { search: '?hide=watched', hides: true },
  ])(
    "should read the eye's hide under $search as $hides",
    async ({ search, hides }) => {
      const { hidesWatched } = await renderAt(TRENDING, search);

      expect(await readKnown(hidesWatched)).toBe(hides);
    },
  );

  it('should drop page on setting hide, in one replace', async () => {
    const { setWatched } = await renderAt(TRENDING, '?page=3');

    await setWatched('hide');

    expectOneReplace();
    expect(lastReplace()).toBe('/shows/trending?hide=watched');
  });

  it('should push the period, keeping the eye and dropping page', async () => {
    const { setPeriod } = await renderAt(
      WATCHED_WEEKLY,
      '?page=3&fade=watched',
    );

    await setPeriod('monthly');

    expect(lastPush()).toBe('/movies/watched/monthly?fade=watched');
  });

  it('should not navigate on setting a period off a period list', async () => {
    const { setPeriod } = await renderAt(TRENDING, '?page=3');

    await setPeriod('monthly');
    await waitNegativeClaim();

    expect(goto).not.toHaveBeenCalled();
  });

  it.each([
    { page: 3, href: '/movies/watched/weekly?page=3&fade=watched' },
    { page: 1, href: '/movies/watched/weekly?fade=watched' },
  ])(
    'should give page $page the href $href',
    async ({ page, href }) => {
      const { pageHref } = await renderAt(
        WATCHED_WEEKLY,
        '?page=2&fade=watched',
      );

      const hrefOf = await readKnown(pageHref);

      expect(hrefOf(page)).toBe(href);
    },
  );
});
