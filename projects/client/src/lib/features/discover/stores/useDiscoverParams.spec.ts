import { goto } from '$app/navigation';
import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import type { DiscoverView } from '$lib/requests/models/DiscoverPeriod.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import { WATCHED_WEEKLY } from '$mocks/data/discover/WATCHED_WEEKLY.ts';
import { withEyeStates } from '$test/beds/filters/withEyeStates.ts';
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

  it.each([
    { search: '?fade=watched', hides: false },
    { search: '?hide=watched', hides: true },
    { search: '?hide=dropped', hides: false },
  ])(
    "should read the eye's hide under $search as $hides",
    async ({ search, hides }) => {
      const { hidesWatched } = await renderAt(TRENDING, search);

      expect(await readKnown(hidesWatched)).toBe(hides);
    },
  );

  it('should read every eye state the URL holds', async () => {
    const { states } = await renderAt(TRENDING, '?fade=watched&hide=dropped');

    expect(await readKnown(states)).toEqual({
      watched: 'fade',
      dropped: 'hide',
    });
  });

  it.each<{ to: EyeStates; next: string }>([
    { to: { watched: 'hide' }, next: '?hide=watched' },
    { to: { dropped: 'hide' }, next: '?page=3&hide=dropped' },
    { to: { watched: 'fade' }, next: '?page=3&fade=watched' },
  ])(
    'should replace ?page=3 with $next on setting $to',
    async ({ to, next }) => {
      const { setStates } = await renderAt(TRENDING, '?page=3');

      await setStates(withEyeStates(to));

      expectOneReplace();
      expect(lastReplace()).toBe(`/shows/trending${next}`);
    },
  );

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
});
