import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { page } from '$app/state';
import type { EyeStates } from '#lib/features/filters/EYE_STATES.ts';
import { PROGRESS_SORTS } from '#lib/features/progress/PROGRESS_SORTS.ts';
import type { ProgressFilters } from '#lib/features/progress/ProgressFilters.ts';
import { UrlBuilder } from '#lib/utils/url/UrlBuilder.ts';
import { PROGRESS_ROUTE } from '#mocks/data/navigation/PROGRESS_ROUTE.ts';
import { SHOW_ROUTE } from '#mocks/data/navigation/SHOW_ROUTE.ts';
import { PROGRESS_PATH } from '#mocks/data/users/PROGRESS_PATH.ts';
import { withEyeStates } from '#test/beds/filters/withEyeStates.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { collectStates } from '#test/beds/store/collectStates.ts';
import { readKnown } from '#test/beds/store/readKnown.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { valueObservable } from '#test/beds/store/valueObservable.ts';
import { expectOneReplace } from '#test/beds/url/expectOneReplace.ts';
import { followPushes } from '#test/beds/url/followPushes.ts';
import { followNavigations } from '#test/beds/url/followNavigations.svelte.ts';
import { gotoCallsBeforeLanding } from '#test/beds/url/gotoCallsBeforeLanding.ts';
import { startNavigation } from '#test/beds/url/startNavigation.ts';
import { holdFirstNavigation } from '#test/beds/url/holdFirstNavigation.ts';
import { lastPush } from '#test/beds/url/lastPush.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { urlAt } from '#test/beds/url/urlAt.ts';
import { BehaviorSubject, type Observable } from 'rxjs';
import { describe, expect, expectTypeOf, it, vi } from 'vitest';
import { useProgressParams } from './useProgressParams.ts';

const WATCHED_TITLE = {
  view: 'watched',
  sort: { by: 'title', how: 'desc' },
} as const satisfies ProgressFilters;
const DROPPED_HIDDEN = {
  view: 'dropped',
  sort: { by: 'hidden', how: 'asc' },
} as const satisfies ProgressFilters;

function renderParams(filters = '') {
  return renderStore(() => useProgressParams(valueObservable(filters)));
}

const segmentsOf = (path: string) => path.slice(PROGRESS_PATH.length + 1);

// The route hands the path's segments on, so the store gets what the URL shows.
function renderAt(filters: ProgressFilters, search = '') {
  const path = UrlBuilder.progress(filters);
  openAt(`${path}${search}`);
  return renderParams(segmentsOf(path));
}

type FollowSetWatchedParams = {
  at: ProgressFilters;
  search?: `?${string}`;
  to: 'fade' | 'hide';
  stream: 'hidden' | 'narrowing' | 'list';
};

// Every value the stream emits while Watched moves to `to`.
async function followSetWatched(
  { at, search, to, stream }: FollowSetWatchedParams,
) {
  const path = UrlBuilder.progress(at);
  followNavigations(path, search);
  const params = await renderParams(segmentsOf(path));
  const seen = collectStates<unknown>(params[stream]);

  await params.setStates(withEyeStates({ watched: to }));
  await vi.waitFor(async () =>
    expect(await readKnown(params.states)).toEqual({ watched: to })
  );
  await waitNegativeClaim();

  return seen;
}

describe('store: useProgressParams', () => {
  describe('filters', () => {
    it('should type the filters per view', () => {
      expectTypeOf(useProgressParams).returns.toHaveProperty('filters')
        .toEqualTypeOf<Observable<ProgressFilters>>();
    });

    it.each([
      { filters: 'watched/title/desc', expected: WATCHED_TITLE },
      { filters: 'dropped/hidden/asc', expected: DROPPED_HIDDEN },
    ])('should read $filters', async ({ filters, expected }) => {
      openAt(UrlBuilder.progress(expected));
      const params = await renderParams(filters);

      expect(await readKnown(params.filters)).toEqual(expected);
    });

    it('should follow the route and skip a path that reads the same', async () => {
      openAt(PROGRESS_PATH);
      const filters = new BehaviorSubject('');
      const params = await renderStore(() => useProgressParams(filters));
      const seen = collectStates(params.filters);

      filters.next('watched/added/asc');
      filters.next('watched/title/desc');
      filters.next('dropped/hidden/asc');

      expect(seen).toEqual([
        { view: 'watched', sort: { by: 'added', how: 'asc' } },
        WATCHED_TITLE,
        DROPPED_HIDDEN,
      ]);
    });
  });

  describe('setView', () => {
    it('should push the bare dropped view, keep hide and fade and drop show, list and page', async () => {
      const { setView } = await renderAt(
        WATCHED_TITLE,
        '?hide_completed=true&show=12&list=me%2Fwatchlist&page=3&fade=watched',
      );

      await setView('dropped');

      expect(lastPush()).toBe(
        `${
          UrlBuilder.progress({ view: 'dropped' })
        }?hide_completed=true&fade=watched`,
      );
    });

    it('should push the bare watched view', async () => {
      const { setView } = await renderAt(
        DROPPED_HIDDEN,
        '?fade=watched&page=2',
      );

      await setView('watched');

      expect(lastPush()).toBe(`${PROGRESS_PATH}?fade=watched`);
    });
  });

  describe('selectSort', () => {
    it.each(PROGRESS_SORTS.watched)(
      'should push the watched view at $by $how and keep the query minus page',
      async ({ by, how }) => {
        const { selectSort } = await renderAt(
          WATCHED_TITLE,
          '?hide_completed=true&show=12&page=3&fade=watched&ref=feed',
        );

        await selectSort(by);

        expect(lastPush()).toBe(
          `${
            UrlBuilder.progress({ view: 'watched', sort: { by, how } })
          }?hide_completed=true&show=12&fade=watched&ref=feed`,
        );
      },
    );

    it.each(PROGRESS_SORTS.dropped)(
      'should push the dropped view at $by $how and keep the query minus page',
      async ({ by, how }) => {
        const { selectSort } = await renderAt(
          DROPPED_HIDDEN,
          '?page=3&fade=watched',
        );

        await selectSort(by);

        expect(lastPush()).toBe(
          `${
            UrlBuilder.progress({ view: 'dropped', sort: { by, how } })
          }?fade=watched`,
        );
      },
    );

    it('should push for the sort already showing', async () => {
      const [{ by, how }] = PROGRESS_SORTS.watched;
      openAt(PROGRESS_PATH);
      const { selectSort } = await renderParams();

      await selectSort(by);

      expect(lastPush()).toBe(
        UrlBuilder.progress({ view: 'watched', sort: { by, how } }),
      );
    });

    it.each([
      { filters: WATCHED_TITLE, by: 'hidden' as const },
      { filters: DROPPED_HIDDEN, by: 'released' as const },
    ])(
      'should not navigate for $by on the $filters.view view, which lacks it',
      async ({ filters, by }) => {
        const { selectSort } = await renderAt(filters, '?page=3');

        await selectSort(by);
        await waitNegativeClaim();

        expect(goto).not.toHaveBeenCalled();
      },
    );
  });

  describe('reverseSort', () => {
    it.each([
      {
        filters: WATCHED_TITLE,
        reversed: UrlBuilder.progress({
          view: 'watched',
          sort: { by: 'title', how: 'asc' },
        }),
      },
      {
        filters: DROPPED_HIDDEN,
        reversed: UrlBuilder.progress({
          view: 'dropped',
          sort: { by: 'hidden', how: 'desc' },
        }),
      },
    ])(
      'should push $reversed and keep the query minus page',
      async ({ filters, reversed }) => {
        const { reverseSort } = await renderAt(
          filters,
          '?fade=watched&page=3',
        );

        await reverseSort();

        expect(lastPush()).toBe(`${reversed}?fade=watched`);
      },
    );

    it('should reverse the default sort of the bare path', async () => {
      openAt(PROGRESS_PATH);
      const { reverseSort } = await renderParams();

      await reverseSort();

      expect(lastPush()).toBe(
        UrlBuilder.progress({ sort: { by: 'added', how: 'desc' } }),
      );
    });
  });

  describe('pushes in a row', () => {
    it('should flip the direction and flip it back on two presses with no wait between them', async () => {
      const { route, pushes } = followPushes(
        PROGRESS_PATH,
        `${UrlBuilder.progress(WATCHED_TITLE)}?fade=watched`,
      );
      const { reverseSort } = await renderStore(() => useProgressParams(route));

      await Promise.all([reverseSort(), reverseSort()]);

      expect(pushes()).toEqual([
        `${
          UrlBuilder.progress({
            view: 'watched',
            sort: { by: 'title', how: 'asc' },
          })
        }?fade=watched`,
        `${UrlBuilder.progress(WATCHED_TITLE)}?fade=watched`,
      ]);
    });

    it('should end on a sort picked just before a reverse, reversed', async () => {
      const { route, pushes } = followPushes(
        PROGRESS_PATH,
        UrlBuilder.progress(WATCHED_TITLE),
      );
      const { selectSort, reverseSort } = await renderStore(() =>
        useProgressParams(route)
      );

      await Promise.all([selectSort('plays'), reverseSort()]);

      expect(pushes()).toEqual([
        UrlBuilder.progress({
          view: 'watched',
          sort: { by: 'plays', how: 'desc' },
        }),
        UrlBuilder.progress({
          view: 'watched',
          sort: { by: 'plays', how: 'asc' },
        }),
      ]);
    });

    it('should sort the view set just before the sort pick', async () => {
      const { route, pushes } = followPushes(
        PROGRESS_PATH,
        UrlBuilder.progress(WATCHED_TITLE),
      );
      const { setView, selectSort } = await renderStore(() =>
        useProgressParams(route)
      );

      await Promise.all([setView('dropped'), selectSort('hidden')]);

      expect(pushes()).toEqual([
        UrlBuilder.progress({ view: 'dropped' }),
        UrlBuilder.progress({
          view: 'dropped',
          sort: { by: 'hidden', how: 'desc' },
        }),
      ]);
    });
    it('should not run a push queued behind a pending one once the route has left the progress page', async () => {
      const held = holdFirstNavigation();
      page.route.id = PROGRESS_ROUTE;
      const { reverseSort } = await renderAt(WATCHED_TITLE);

      const first = reverseSort();
      await vi.waitFor(() => expect(goto).toHaveBeenCalledOnce());
      const queued = reverseSort();
      await waitNegativeClaim();
      expect(goto).toHaveBeenCalledOnce();
      page.route.id = SHOW_ROUTE;
      held.resolve();
      await Promise.all([first, queued]);
      await waitNegativeClaim();

      expect(goto).toHaveBeenCalledOnce();
    });

    it('should run a press made during another navigation once it lands on the progress page', async () => {
      page.route.id = PROGRESS_ROUTE;
      const { reverseSort } = await renderAt(WATCHED_TITLE);

      const calls = await gotoCallsBeforeLanding(reverseSort);

      expect(calls).toBe(0);
      expect(lastPush()).toBe(
        UrlBuilder.progress({
          view: 'watched',
          sort: { by: 'title', how: 'asc' },
        }),
      );
    });

    it('should drop a press made during another navigation that lands on another route', async () => {
      page.route.id = PROGRESS_ROUTE;
      const { reverseSort } = await renderAt(WATCHED_TITLE);
      const navigation = startNavigation();

      const pushed = reverseSort();
      page.route.id = SHOW_ROUTE;
      navigation.land();
      await pushed;
      await waitNegativeClaim();

      expect(goto).not.toHaveBeenCalled();
    });

    it('should still run a push after one that failed', async () => {
      vi.mocked(goto).mockImplementationOnce(() => {
        throw new Error('push failed');
      });
      const { reverseSort } = await renderAt(WATCHED_TITLE);

      const failed = reverseSort();
      await reverseSort();
      await failed;

      expect(goto).toHaveBeenCalledTimes(2);
      expect(lastPush()).toBe(
        UrlBuilder.progress({
          view: 'watched',
          sort: { by: 'title', how: 'asc' },
        }),
      );
    });
  });

  describe('states', () => {
    it.each<{ search: string; states: EyeStates }>([
      { search: '?hide_completed=true', states: { watched: 'hide' } },
      { search: '?fade=watched', states: { watched: 'fade' } },
      { search: '?hide=watched', states: {} },
    ])('should read $search as $states', async ({ search, states }) => {
      const params = await renderAt(WATCHED_TITLE, search);

      expect(await readKnown(params.states)).toEqual(states);
    });

    it.each<{ search: string; to: EyeStates; next: string }>(
      [
        {
          search: '?show=12&page=3',
          to: { watched: 'hide' },
          next: '?show=12&hide_completed=true',
        },
        {
          search: '?show=12&fade=watched&page=3',
          to: { watched: 'hide' },
          next: '?show=12&hide_completed=true',
        },
        {
          search: '?show=12&hide_completed=true&page=3',
          to: { watched: 'fade' },
          next: '?show=12&fade=watched',
        },
        {
          search: '?show=12&hide_completed=true&page=3',
          to: { watched: undefined },
          next: '?show=12',
        },
        {
          search: '?hide_completed=true&page=3',
          to: { rated: 'hide' },
          next: '?hide_completed=true&hide=rated',
        },
      ],
    )(
      'should replace $search with $next on setting $to',
      async ({ search, to, next }) => {
        const { setStates } = await renderAt(WATCHED_TITLE, search);

        await setStates(withEyeStates(to));

        expectOneReplace();
        expect(lastReplace()).toBe(
          `${UrlBuilder.progress(WATCHED_TITLE)}${next}`,
        );
      },
    );
  });

  describe('hidden', () => {
    it.each<{ at: ProgressFilters; search: string; hides: EyeStates }>([
      { at: WATCHED_TITLE, search: '', hides: {} },
      { at: WATCHED_TITLE, search: '?fade=watched,rated', hides: {} },
      {
        at: WATCHED_TITLE,
        search: '?hide_completed=true',
        hides: { watched: 'hide' },
      },
      {
        at: WATCHED_TITLE,
        search: '?hide_completed=true&hide=rated,watching&fade=dropped',
        hides: { watched: 'hide', watching: 'hide', rated: 'hide' },
      },
      { at: WATCHED_TITLE, search: '?hide=watched', hides: {} },
      { at: DROPPED_HIDDEN, search: '', hides: {} },
      { at: DROPPED_HIDDEN, search: '?fade=watched', hides: {} },
      {
        at: DROPPED_HIDDEN,
        search: '?hide_completed=true',
        hides: { watched: 'hide' },
      },
    ])(
      'should read $search on the $at.view view as $hides',
      async ({ at, search, hides }) => {
        const params = await renderAt(at, search);

        expect(await readKnown(params.hidden)).toEqual(hides);
      },
    );

    it.each([WATCHED_TITLE, DROPPED_HIDDEN])(
      'should emit no change on fade on the $view view',
      async (at) => {
        const seen = await followSetWatched({
          at,
          to: 'fade',
          stream: 'hidden',
        });

        expect(seen).toEqual([{}]);
      },
    );

    it('should emit the hide on the dropped view', async () => {
      const seen = await followSetWatched({
        at: DROPPED_HIDDEN,
        to: 'hide',
        stream: 'hidden',
      });

      expect(seen).toEqual([{}, { watched: 'hide' }]);
    });
  });

  it('should read every state the URL holds, with Watched hidden by hide_completed alone', async () => {
    const params = await renderAt(
      WATCHED_TITLE,
      '?fade=rated&hide=watched,dropped&hide_completed=true',
    );

    expect(await readKnown(params.states)).toEqual({
      watched: 'hide',
      dropped: 'hide',
      rated: 'fade',
    });
  });

  describe('show', () => {
    it.each([
      { search: '', show: null },
      { search: '?show=12', show: 12 },
      { search: '?show=0', show: null },
      { search: '?show=12a', show: null },
      { search: '?show=-1', show: null },
    ])('should read $search as $show', async ({ search, show }) => {
      const params = await renderAt(WATCHED_TITLE, search);

      expect(await readKnown(params.show)).toBe(show);
    });

    it('should read null on the dropped view', async () => {
      const params = await renderAt(DROPPED_HIDDEN, '?show=12');

      expect(await readKnown(params.show)).toBeNull();
    });

    it('should clear the show and the page in one replace and keep the rest', async () => {
      const { clearShow } = await renderAt(
        WATCHED_TITLE,
        '?hide_completed=true&show=12&page=3&fade=watched',
      );

      await clearShow();

      expectOneReplace();
      expect(lastReplace()).toBe(
        `${
          UrlBuilder.progress(WATCHED_TITLE)
        }?hide_completed=true&fade=watched`,
      );
    });
  });

  describe('narrowing', () => {
    const NARROWED = '?show=12&list=harry_du_bois%2F5678';
    const BOTH = {
      show: 12,
      list: { kind: 'personal', user: 'harry_du_bois', slug: '5678' },
    };

    it('should read null with neither the show nor the list', async () => {
      const params = await renderAt(WATCHED_TITLE);

      expect(await readKnown(params.narrowing)).toBeNull();
    });

    it('should clear the show and the list in one emission when one URL change clears both', async () => {
      followNavigations(PROGRESS_PATH, NARROWED);
      const params = await renderParams();
      const seen = collectStates(params.narrowing);

      await goto(resolve(PROGRESS_PATH));
      await vi.waitFor(() => expect(seen.at(-1)).toBeNull());

      expect(seen).toEqual([BOTH, null]);
    });

    it('should emit no change while another param changes', async () => {
      const seen = await followSetWatched({
        at: WATCHED_TITLE,
        search: NARROWED,
        to: 'fade',
        stream: 'narrowing',
      });

      expect(seen).toEqual([BOTH]);
    });

    it('should emit no change on a change of sort', async () => {
      openAt(`${PROGRESS_PATH}${NARROWED}`);
      const filters = new BehaviorSubject('');
      const params = await renderStore(() => useProgressParams(filters));
      const seen = collectStates(params.narrowing);

      filters.next('watched/title/desc');
      await waitNegativeClaim();

      expect(seen).toEqual([BOTH]);
    });
  });

  describe('list', () => {
    it.each([
      { search: '', list: null },
      { search: '?list=me%2Fwatchlist', list: 'watchlist' },
      { search: '?list=me/favorites', list: 'favorites' },
      {
        search: '?list=harry_du_bois%2F5678',
        list: { kind: 'personal', user: 'harry_du_bois', slug: '5678' },
      },
      { search: '?list=2345', list: { kind: 'official', id: 2345 } },
      { search: '?list=someone%2Fwatchlist', list: null },
      { search: '?list=0', list: null },
    ])('should read $search as $list', async ({ search, list }) => {
      const params = await renderAt(WATCHED_TITLE, search);

      expect(await readKnown(params.list)).toEqual(list);
    });

    it('should read null on the dropped view', async () => {
      const params = await renderAt(DROPPED_HIDDEN, '?list=me%2Fwatchlist');

      expect(await readKnown(params.list)).toBeNull();
    });

    it('should read null once for two unreadable values in a row', async () => {
      followNavigations(PROGRESS_PATH, '?list=someone%2Fwatchlist');
      const params = await renderParams();
      const seen = collectStates(params.list);

      await goto(resolve(`${PROGRESS_PATH}?list=0&fade=watched`));
      await vi.waitFor(async () =>
        expect(await readKnown(params.states)).toEqual({ watched: 'fade' })
      );
      await waitNegativeClaim();

      expect(seen).toEqual([null]);
    });

    it('should emit no change while another param changes', async () => {
      const seen = await followSetWatched({
        at: WATCHED_TITLE,
        search: '?list=harry_du_bois%2F5678',
        to: 'fade',
        stream: 'list',
      });

      expect(seen).toEqual([
        { kind: 'personal', user: 'harry_du_bois', slug: '5678' },
      ]);
    });

    it('should clear the list and the page in one replace and keep the rest', async () => {
      const { clearList } = await renderAt(
        WATCHED_TITLE,
        '?hide_completed=true&show=12&list=me%2Fwatchlist&page=3&fade=watched',
      );

      await clearList();

      expectOneReplace();
      const url = urlAt(lastReplace());
      expect(url.pathname).toBe(UrlBuilder.progress(WATCHED_TITLE));
      expect(Object.fromEntries(url.searchParams)).toEqual({
        hide_completed: 'true',
        show: '12',
        fade: 'watched',
      });
    });
  });

  describe('terms', () => {
    it.each([WATCHED_TITLE, DROPPED_HIDDEN])(
      'should read ?terms=silo as the term on the $view view',
      async (at) => {
        const { terms } = await renderAt(at, '?terms=silo');

        expect(await readKnown(terms.term)).toBe('silo');
      },
    );

    it('should replace the term, dropping the page and keeping the rest', async () => {
      const { terms } = await renderAt(
        WATCHED_TITLE,
        '?hide_completed=true&show=12&page=3&fade=watched',
      );

      await terms.set('silo');

      expectOneReplace();
      expect(lastReplace()).toBe(
        `${
          UrlBuilder.progress(WATCHED_TITLE)
        }?hide_completed=true&show=12&fade=watched&terms=silo`,
      );
    });

    it.each(
      [
        { from: WATCHED_TITLE, to: 'dropped' },
        { from: DROPPED_HIDDEN, to: 'watched' },
      ] as const,
    )(
      'should keep the term through a change to the $to view',
      async ({ from, to }) => {
        const { setView } = await renderAt(from, '?terms=silo&page=3');

        await setView(to);

        expect(lastPush()).toBe(
          `${UrlBuilder.progress({ view: to })}?terms=silo`,
        );
      },
    );

    it('should keep the term through a change of the sort and its reverse', async () => {
      const { selectSort, reverseSort } = await renderAt(
        WATCHED_TITLE,
        '?terms=silo&page=3',
      );

      await selectSort('added');
      expect(lastPush()).toBe(
        `${
          UrlBuilder.progress({
            view: 'watched',
            sort: { by: 'added', how: 'asc' },
          })
        }?terms=silo`,
      );

      await reverseSort();
      expect(lastPush()).toBe(
        `${
          UrlBuilder.progress({
            view: 'watched',
            sort: { by: 'title', how: 'asc' },
          })
        }?terms=silo`,
      );
    });

    it.each(
      [
        { clear: 'clearShow', param: 'show=12' },
        { clear: 'clearList', param: 'list=2345' },
      ] as const,
    )(
      'should keep the term through $clear',
      async ({ clear, param }) => {
        const params = await renderAt(
          WATCHED_TITLE,
          `?${param}&terms=silo&page=3`,
        );

        await params[clear]();

        expect(lastReplace()).toBe(
          `${UrlBuilder.progress(WATCHED_TITLE)}?terms=silo`,
        );
      },
    );
  });

  describe('page', () => {
    it('should read ?page=4 as page 4', async () => {
      const params = await renderAt(WATCHED_TITLE, '?page=4');

      expect(await readKnown(params.page)).toBe(4);
    });

    it('should replace the page and keep the rest', async () => {
      const { replacePage } = await renderAt(
        DROPPED_HIDDEN,
        '?fade=watched&page=4',
      );

      await replacePage(2);

      expectOneReplace();
      expect(lastReplace()).toBe(
        `${UrlBuilder.progress(DROPPED_HIDDEN)}?fade=watched&page=2`,
      );
    });
  });
});
