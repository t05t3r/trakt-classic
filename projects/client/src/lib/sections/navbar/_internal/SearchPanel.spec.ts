import {
  type RecentSearch,
  useRecentSearches,
} from '$lib/features/search/stores/useRecentSearches.ts';
import { useSearchType } from '$lib/features/search/stores/useSearchType.ts';
import type { SearchType } from '$lib/requests/models/SearchType.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { time } from '$lib/utils/timing/time.ts';
import { POPULAR_LISTS_URL } from '$mocks/data/lists/POPULAR_LISTS_URL.ts';
import { PopularListsResponseMock } from '$mocks/data/lists/response/PopularListsResponseMock.ts';
import { DEVS_SEARCH } from '$mocks/data/search/DEVS_SEARCH.ts';
import { MEDIA_HITS_RESPONSE } from '$mocks/data/search/MEDIA_HITS_RESPONSE.ts';
import { SearchHereticResponseMock } from '$mocks/data/search/response/SearchHereticResponseMock.ts';
import { SearchSiloResponseMock } from '$mocks/data/search/response/SearchSiloResponseMock.ts';
import { SEARCH_TRENDING_SHOWS_URL } from '$mocks/data/search/SEARCH_TRENDING_SHOWS_URL.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { fixNow } from '$test/beds/date/fixNow.ts';
import { controlledBy } from '$test/beds/dom/controlledBy.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { REMOVALS } from '$test/beds/focus/REMOVALS.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { setNetwork } from '$test/beds/network/setNetwork.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { ageLoadedData } from '$test/beds/query/ageLoadedData.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { pagedResponse } from '$test/beds/request/pagedResponse.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { stubScrollIntoView } from '$test/beds/scroll/stubScrollIntoView.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { storeRecentSearches } from '$test/beds/store/storeRecentSearches.ts';
import { fireEvent, screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it, onTestFinished } from 'vitest';
import SearchPanel from './SearchPanel.svelte';

// Leaves out the most searched, whose path is longer.
const HITS_URL = 'http://localhost/search/:type';
const PERSONAL_URL = POPULAR_LISTS_URL.replace(':type', 'personal');
const OFFICIAL_URL = POPULAR_LISTS_URL.replace(':type', 'official');

const DUNE: RecentSearch = { term: 'dune', type: 'media' };
const DUNE_PEOPLE: RecentSearch = { term: 'dune', type: 'people' };

// How browsers mark a key of a composition, Safari the one that ends it by its code alone.
const COMPOSING = [
  { mark: 'isComposing', init: { isComposing: true } },
  { mark: 'the key code 229', init: { keyCode: 229 } },
];

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  phone: WELL_KNOWN_MEDIA_QUERY.mobile,
});

const serveHits = (itemCount = 2) =>
  servePaged({
    url: HITS_URL,
    body: [...SearchHereticResponseMock, ...SearchSiloResponseMock],
    itemCount,
  });

async function openPanel(
  { type = 'media', term = '' }: { type?: SearchType; term?: string } = {},
) {
  const { hooks, rerender } = renderComponent(SearchPanel, {
    props: { open: false, term },
    factory: () => ({
      ...useSearchType(),
      ...useRecentSearches(),
      waitForLateRequests: useWaitForLateRequests(),
    }),
  });
  const stores = await hooks;
  stores.setType(type);
  await rerender({ open: true, term });

  return stores;
}

const field = () => screen.getByRole('searchbox', { name: 'Search' });
const section = (name: string) => screen.findByRole('group', { name });
const sectionNames = () =>
  screen.queryAllByRole('group').map((group) =>
    within(group).getByRole('heading').textContent
  );
const row = (name: string | RegExp) => screen.findByRole('link', { name });
const queryRow = (name: string | RegExp) =>
  screen.queryByRole('link', { name });
const body = () => controlledBy(field());
const pick = (name: string) =>
  userEvent.click(screen.getByRole('tab', { name }));

const highlighted = () => {
  const id = field().getAttribute('aria-activedescendant');
  return id === null ? undefined : document.getElementById(id);
};

const press = (key: string, init: KeyboardEventInit = {}) =>
  fireEvent.keyDown(field(), { key, ...init });

// The links the test opened, each with whether it asked for a new tab in every browser.
function recordOpens() {
  const opens: {
    href: string | null;
    isNewTab: boolean | 'in some browsers';
  }[] = [];
  const record = (event: MouseEvent) => {
    const link = event.target instanceof Element && event.target.closest('a');
    if (!link) return;

    // jsdom cannot navigate.
    event.preventDefault();
    // Safari reads only the target of a scripted click.
    const asks = [link.target === '_blank', event.ctrlKey, event.metaKey];
    opens.push({
      href: link.getAttribute('href'),
      isNewTab: asks.every(Boolean) ||
        (asks.some(Boolean) && 'in some browsers'),
    });
  };
  document.addEventListener('click', record);
  onTestFinished(() => document.removeEventListener('click', record));

  return opens;
}

describe('component: SearchPanel', () => {
  beforeEach(() => {
    setLayout('desktop');
    stubClientRects();
    stubScrollIntoView();
  });

  it('should request nothing while it is closed', async () => {
    const requests = await captureRequests(async () => {
      const { hooks } = renderComponent(SearchPanel, {
        props: { open: false, term: 'silo' },
        factory: useWaitForLateRequests,
      });
      const waitForLateRequests = await hooks;
      await waitForLateRequests();
    }, { pathIncludes: '/search/' });

    expect(requests).toEqual([]);
  });

  it.each(COMPOSING)(
    'should stay open on the Escape that ends a composition in its field, marked by $mark',
    async ({ init }) => {
      await openPanel();
      const dialog = screen.getByRole('dialog', { name: 'Search' });

      await press('Escape', init);
      await waitNegativeClaim();
      expect(dialog).toBeInTheDocument();

      await press('Escape');
      await waitFor(() => expect(dialog).not.toBeInTheDocument());
    },
  );

  describe('a term', () => {
    it('should show its results under their heading', async () => {
      serveHits();
      await openPanel({ term: 'silo' });

      const results = within(await section('Results'));

      expect(await results.findByRole('link', { name: /^Heretic/ }))
        .toHaveAttribute('href', '/movies/heretic-2024');
      expect(results.getByRole('link', { name: /^Silo/ }))
        .toHaveAttribute('href', '/shows/silo');
      expect(sectionNames()).toEqual(['Results']);
    });

    it.each(
      [
        { itemCount: 1, type: 'shows', name: 'View all 1 result in Shows' },
        { itemCount: 50, type: 'shows', name: 'View all 50 results in Shows' },
        { itemCount: 51, type: 'shows', name: 'View all 50+ results in Shows' },
      ] as const,
    )(
      'should link all $itemCount results of a type as "$name"',
      async ({ itemCount, type, name }) => {
        serveHits(itemCount);
        await openPanel({ type, term: ' silo ' });

        expect(await row(name)).toHaveAttribute(
          'href',
          '/search/shows?query=silo',
        );
      },
    );

    it('should name both types where it searches shows and movies', async () => {
      serveHits();
      await openPanel({ term: 'silo' });

      expect(await row('View all 2 results in Shows & Movies'))
        .toHaveAttribute('href', '/search?query=silo');
    });

    it('should show one line and no section with no hit', async () => {
      await openPanel({ term: 'zzcva' });

      expect(await screen.findByText('No matches for “zzcva”.'))
        .toBeInTheDocument();
      expect(sectionNames()).toEqual([]);
      expect(queryRow(/View all/)).not.toBeInTheDocument();
    });

    it('should show its heading, busy, while its first read loads', async () => {
      const { requested, release } = holdRequest({
        method: 'get',
        url: HITS_URL,
      });
      await openPanel({ term: 'silo' });
      await requested;

      const results = await section('Results');
      expect(results.querySelector('[aria-busy="true"]')).toBeInTheDocument();
      expect(body()).toHaveAttribute('aria-busy', 'false');
      release();

      await screen.findByText('No matches for “silo”.');
      expect(sectionNames()).toEqual([]);
    });

    it('should show an error, and give the field the focus of its pressed Retry', async () => {
      serveHits();
      failOnce(HITS_URL);
      await openPanel({ term: 'silo' });
      const retry = await screen.findByRole('button', { name: 'Retry' });

      await userEvent.click(retry);

      await waitFor(() => expect(field()).toHaveFocus());
      expect(await row(/^Silo/)).toBeInTheDocument();
    });
  });

  describe('no term', () => {
    it.each(
      [
        { type: 'media', shown: /^Heretic/ },
        { type: 'shows', shown: /^Silo/ },
        { type: 'movies', shown: /^Heretic/ },
      ] as const,
    )(
      'should show the most searched of $type, with no view-all link',
      async ({ type, shown }) => {
        await openPanel({ type });

        expect(within(await section('Most searched')).getByRole('heading'))
          .toBeInTheDocument();
        expect(await row(shown)).toBeInTheDocument();
        expect(queryRow(/View all/)).not.toBeInTheDocument();
      },
    );

    it('should show on a press of Clear, with the focus in the field', async () => {
      serveHits();
      await openPanel({ term: 'silo' });
      await section('Results');

      await userEvent.click(screen.getByRole('button', { name: 'Clear' }));

      expect(await section('Most searched')).toBeInTheDocument();
      expect(field()).toHaveValue('');
      expect(field()).toHaveFocus();
    });

    it("should show the month's birthdays on People", async () => {
      fixNow(new Date(2026, 8, 10));
      await openPanel({ type: 'people' });

      expect(await section('Birthdays this month')).toBeInTheDocument();
      expect((await screen.findAllByRole('link')).length).toBe(1);
    });

    it('should hide the birthdays whole once none is left', async () => {
      fixNow(new Date(2026, 9, 1));
      const { waitForLateRequests } = await openPanel({ type: 'people' });
      await waitForLateRequests();

      expect(sectionNames()).toEqual([]);
      expect(screen.queryByText(/No matches/)).not.toBeInTheDocument();
    });

    it('should show the popular and the official lists, each with its page', async () => {
      await openPanel({ type: 'lists' });

      expect(await row('View all popular lists')).toHaveAttribute(
        'href',
        '/search/lists?type=personal',
      );
      expect(await row('View all official lists')).toHaveAttribute(
        'href',
        '/search/lists?type=official',
      );
      expect(sectionNames()).toEqual([
        'Popular lists',
        'Popular official lists',
      ]);
    });
  });

  describe('the two View all links of Lists', () => {
    const expectLinks = async () => {
      expect(await row('View all popular lists')).toBeInTheDocument();
      expect(await row('View all official lists')).toBeInTheDocument();
    };

    it('should show while their sections load', async () => {
      const held = [PERSONAL_URL, OFFICIAL_URL].map((url) =>
        holdRequest({ method: 'get', url })
      );
      await openPanel({ type: 'lists' });
      await Promise.all(held.map(({ requested }) => requested));

      for (const name of ['Popular lists', 'Popular official lists']) {
        expect((await section(name)).querySelector('[aria-busy="true"]'))
          .toBeInTheDocument();
      }
      await expectLinks();
    });

    it('should show where their sections fail', async () => {
      [PERSONAL_URL, OFFICIAL_URL].forEach((url) => failOnce(url));
      await openPanel({ type: 'lists' });

      await waitFor(() =>
        expect(screen.getAllByRole('button', { name: 'Retry' }))
          .toHaveLength(2)
      );
      await expectLinks();
    });
  });

  describe('while a later read loads', () => {
    it('should show the results loading after People with no birthday left', async () => {
      fixNow(new Date(2026, 9, 1));
      const { waitForLateRequests } = await openPanel({ type: 'people' });
      await waitForLateRequests();
      expect(sectionNames()).toEqual([]);
      const { requested } = holdRequest({ method: 'get', url: HITS_URL });

      await userEvent.type(field(), 'silo');
      await requested;

      const results = await section('Results');
      expect(results.querySelector('[aria-busy="true"]')).toBeInTheDocument();
      expect(body()).toHaveAttribute('aria-busy', 'false');
    });

    it("should keep the no-match line with the kept reading's term", async () => {
      await openPanel({ term: 'zzcva' });
      const line = await screen.findByText('No matches for “zzcva”.');
      const { requested } = holdRequest({ method: 'get', url: HITS_URL });

      await userEvent.type(field(), 'x');
      await requested;

      expect(body()).toHaveAttribute('aria-busy', 'true');
      expect(field()).toHaveValue('zzcvax');
      expect(line).toHaveTextContent('No matches for “zzcva”.');
    });

    it.each([
      {
        step: 'a new term',
        change: () => userEvent.type(field(), 'x'),
        url: HITS_URL,
      },
      { step: 'a new type', change: () => pick('Shows'), url: HITS_URL },
      {
        step: 'a term cut under 2 characters',
        change: () => userEvent.clear(field()),
        url: SEARCH_TRENDING_SHOWS_URL,
      },
    ])(
      'should keep the last rows with their own term and type on $step',
      async ({ change, url }) => {
        serveHits();
        const { recent } = await openPanel({ term: 'silo' });
        await row(/^Silo/);
        recordOpens();
        const { requested, release } = holdRequest({ method: 'get', url });

        await change();
        await requested;

        expect(body()).toHaveAttribute('aria-busy', 'true');
        expect(sectionNames()).toEqual(['Results']);
        expect(await row('View all 2 results in Shows & Movies'))
          .toHaveAttribute('href', '/search?query=silo');
        await userEvent.click(await row(/^Silo/));
        expect(await readKnown(recent)).toEqual([
          { term: 'silo', type: 'media' },
        ]);

        release();
        await waitFor(() =>
          expect(body()).toHaveAttribute('aria-busy', 'false')
        );
      },
    );
  });

  describe('the highlight', () => {
    const openHits = async () => {
      serveHits();
      const stores = await openPanel({ term: 'silo' });
      await row(/^Silo/);
      field().focus();
      return stores;
    };

    const openLists = async () => {
      servePaged({
        url: PERSONAL_URL,
        body: PopularListsResponseMock.slice(0, 1),
      });
      servePaged({
        url: OFFICIAL_URL,
        body: PopularListsResponseMock.slice(1),
      });
      await openPanel({ type: 'lists' });
      await row(/^Heretic Collection/);
    };

    it('should run over the rows and the view-all link, the focus in the field', async () => {
      await openHits();
      expect(field()).not.toHaveAttribute('aria-activedescendant');

      const places = [
        await row(/^Heretic/),
        await row(/^Silo/),
        await row(/^View all/),
        await row(/^Heretic/),
      ];
      for (const place of places) {
        expect(await press('ArrowDown')).toBe(false);
        expect(highlighted()).toBe(place);
        expect(document.querySelectorAll('.is-highlighted')).toHaveLength(1);
        expect(place).toHaveClass('is-highlighted');
      }

      await press('ArrowUp');
      expect(highlighted()).toBe(await row(/^View all/));
      expect(field()).toHaveFocus();
    });

    it('should scroll its row into view', async () => {
      const scroll = stubScrollIntoView();
      await openHits();

      await press('ArrowDown');

      expect(scroll.mock.contexts).toEqual([await row(/^Heretic/)]);
      expect(scroll).toHaveBeenCalledWith({ block: 'nearest' });
    });

    it('should move between the two list columns on Left and Right', async () => {
      await openLists();
      await press('ArrowDown');

      expect(await press('ArrowRight')).toBe(false);
      expect(highlighted()).toBe(await row(/^Heretic Collection/));

      await press('ArrowDown');
      await press('ArrowLeft');
      expect(highlighted()).toBe(await row('View all popular lists'));
    });

    it('should leave Left and Right to the field in the one column of a phone', async () => {
      setLayout('phone');
      await openLists();
      await press('ArrowDown');
      const before = highlighted();

      expect(await press('ArrowRight')).toBe(true);
      expect(highlighted()).toBe(before);
    });

    it.each([
      { name: 'Home', init: { key: 'Home' } },
      { name: 'End', init: { key: 'End' } },
      { name: 'Left', init: { key: 'ArrowLeft' } },
      { name: 'Right', init: { key: 'ArrowRight' } },
      { name: 'Backspace', init: { key: 'Backspace' } },
      { name: 'Delete', init: { key: 'Delete' } },
      { name: 'Alt+Down', init: { key: 'ArrowDown', altKey: true } },
      { name: 'Shift+Up', init: { key: 'ArrowUp', shiftKey: true } },
      { name: 'Ctrl+Down', init: { key: 'ArrowDown', ctrlKey: true } },
    ])('should leave $name to the field', async ({ init }) => {
      await openHits();
      await press('ArrowDown');
      const before = highlighted();

      expect(await press(init.key, init)).toBe(true);
      expect(highlighted()).toBe(before);
    });

    it.each(
      ['ArrowDown', 'Enter'].flatMap((key) =>
        COMPOSING.map((composing) => ({ key, ...composing }))
      ),
    )(
      'should leave $key to the field while it composes text, marked by $mark',
      async ({ key, init }) => {
        const opens = recordOpens();
        await openHits();

        expect(await press(key, init)).toBe(true);
        expect(highlighted()).toBeUndefined();
        expect(opens).toEqual([]);
      },
    );

    it.each([
      { step: 'typing', act: () => userEvent.type(field(), 'x') },
      { step: 'a new type', act: () => pick('Shows') },
      { step: 'the focus moving to a row', act: () => userEvent.tab() },
    ])('should clear on $step', async ({ act }) => {
      await openHits();
      await press('ArrowDown');

      await act();

      expect(highlighted()).toBeUndefined();
      expect(document.querySelector('.is-highlighted')).toBeNull();
    });

    it('should clear when a new reading lands', async () => {
      await openHits();
      const { requested, release } = holdRequest({
        method: 'get',
        url: SEARCH_TRENDING_SHOWS_URL,
      });
      await pick('Shows');
      await userEvent.clear(field());
      await requested;
      await press('ArrowDown');
      expect(highlighted()).toBe(await row(/^Heretic/));

      release();

      await section('Most searched');
      expect(highlighted()).toBeUndefined();
    });

    it('should keep its place as the next term is read, until its reading lands', async () => {
      await openHits();
      const { requested, release } = holdRequest({
        method: 'get',
        url: HITS_URL,
        answer: () => pagedResponse({ body: SearchHereticResponseMock }),
      });
      await userEvent.type(field(), 'x');
      await press('ArrowDown');
      const heretic = await row(/^Heretic/);
      expect(highlighted()).toBe(heretic);

      await requested;
      await waitNegativeClaim();
      expect(body()).toHaveAttribute('aria-busy', 'true');
      expect(highlighted()).toBe(heretic);

      release();
      await waitFor(() => expect(queryRow(/^Silo/)).not.toBeInTheDocument());
      expect(await row(/^Heretic/)).toBeInTheDocument();
      expect(highlighted()).toBeUndefined();
    });

    it('should keep its place on a search of Recent as the first reading loads', async () => {
      storeRecentSearches([DUNE]);
      holdRequest({ method: 'get', url: SEARCH_TRENDING_SHOWS_URL });
      const { requested } = holdRequest({ method: 'get', url: HITS_URL });
      await openPanel({ type: 'shows' });
      await userEvent.type(field(), 'silo');
      await press('ArrowDown');
      const dune = await row('dune');

      await requested;
      await waitNegativeClaim();
      expect(sectionNames()).toEqual(['Results', 'Recent']);
      expect(highlighted()).toBe(dune);
    });

    describe('while the same term is read again', () => {
      const refetch = () => {
        ageLoadedData(time.hours(1));
        setNetwork('offline');
        setNetwork('online');
      };

      const highlightHeretic = async (
        served: typeof SearchSiloResponseMock,
      ) => {
        const { waitForLateRequests } = await openHits();
        await press('ArrowDown');
        const heretic = await row(/^Heretic/);
        expect(highlighted()).toBe(heretic);
        const { requested, release } = holdRequest({
          method: 'get',
          url: HITS_URL,
          answer: () => pagedResponse({ body: served }),
        });
        refetch();
        await requested;

        return { heretic, release, waitForLateRequests };
      };

      it('should keep its place', async () => {
        const { heretic, release, waitForLateRequests } =
          await highlightHeretic(MEDIA_HITS_RESPONSE);
        await waitNegativeClaim();
        expect(highlighted()).toBe(heretic);

        release();
        await waitForLateRequests();

        expect((await screen.findAllByRole('link')).at(0))
          .toBe(await row(/^Silo/));
        expect(highlighted()).toBe(heretic);
      });

      it('should count as none once its row has left, for Enter too', async () => {
        const opens = recordOpens();
        const { heretic, release } = await highlightHeretic(
          SearchSiloResponseMock,
        );

        release();
        await waitFor(() => expect(heretic).not.toBeInTheDocument());

        expect(field()).not.toHaveAttribute('aria-activedescendant');
        await press('Enter');
        expect(opens).toEqual([
          { href: '/search?query=silo', isNewTab: false },
        ]);
        await press('ArrowDown');
        expect(highlighted()).toBe(await row(/^Silo/));
      });
    });

    it('should keep its place as the page loses the focus', async () => {
      await openHits();
      await press('ArrowDown');

      await fireEvent.blur(field());

      expect(highlighted()).toBe(await row(/^Heretic/));
    });

    it('should not move under the pointer', async () => {
      await openHits();
      await press('ArrowDown');

      await userEvent.hover(await row(/^Silo/));

      expect(highlighted()).toBe(await row(/^Heretic/));
    });
  });

  describe('Enter', () => {
    const NEW_TAB = [
      { keys: 'Ctrl+Enter', init: { ctrlKey: true } },
      { keys: 'Cmd+Enter', init: { metaKey: true } },
    ];

    it('should open the highlighted row and add the term to Recent', async () => {
      serveHits();
      const opens = recordOpens();
      const { recent } = await openPanel({ term: 'silo' });
      await row(/^Silo/);
      await press('ArrowDown');

      expect(await press('Enter')).toBe(false);

      expect(opens).toEqual([{
        href: '/movies/heretic-2024',
        isNewTab: false,
      }]);
      expect(await readKnown(recent)).toEqual([{
        term: 'silo',
        type: 'media',
      }]);
    });

    it.each(NEW_TAB)(
      'should open the highlighted row in a new tab on $keys, and add its term to Recent',
      async ({ init }) => {
        serveHits();
        const opens = recordOpens();
        const { recent } = await openPanel({ term: 'silo' });
        await row(/^Silo/);
        await press('ArrowDown');

        await press('Enter', init);

        expect(opens).toEqual([
          { href: '/movies/heretic-2024', isNewTab: true },
        ]);
        expect(await readKnown(recent)).toEqual([
          { term: 'silo', type: 'media' },
        ]);
        expect(field()).toBeInTheDocument();
      },
    );

    it.each([
      { keys: 'Enter', init: {}, isNewTab: false },
      ...NEW_TAB.map((way) => ({ ...way, isNewTab: true })),
    ])(
      'should open the results page of the text and the pill on $keys with no row highlighted, adding nothing to Recent',
      async ({ init, isNewTab }) => {
        serveHits();
        const opens = recordOpens();
        const { recent } = await openPanel({ term: 'silo' });
        await row(/^Silo/);
        holdRequest({ method: 'get', url: HITS_URL });
        await pick('Shows');
        await userEvent.type(field(), 'x');

        await press('Enter', init);

        expect(opens).toEqual([{
          href: '/search/shows?query=silox',
          isNewTab,
        }]);
        expect(await readKnown(recent)).toEqual([]);
      },
    );

    it.each([
      {
        link: 'the highlighted row',
        moves: ['ArrowDown'],
        href: '/movies/heretic-2024',
      },
      {
        link: 'the results page',
        moves: [],
        href: '/search?query=silo',
      },
    ])(
      'should open $link in place on an Enter after a Ctrl+Enter',
      async ({ moves, href }) => {
        serveHits();
        const opens = recordOpens();
        await openPanel({ term: 'silo' });
        await row(/^Silo/);
        for (const key of moves) await press(key);

        await press('Enter', { ctrlKey: true });
        expect(document.querySelector('a[target]')).toBeNull();
        await press('Enter');

        expect(opens).toEqual([
          { href, isNewTab: true },
          { href, isNewTab: false },
        ]);
      },
    );

    it.each([
      { keys: 'Enter', init: {} },
      ...NEW_TAB,
    ])(
      'should do nothing on $keys under 2 characters with no row highlighted',
      async ({ init }) => {
        const opens = recordOpens();
        await openPanel({ term: ' s ' });
        await row(/^Heretic/);

        await press('Enter', init);

        expect(opens).toEqual([]);
      },
    );

    it.each([
      { keys: 'Enter', init: {}, isNewTab: false },
      ...NEW_TAB.map((way) => ({ ...way, isNewTab: true })),
    ])(
      'should open the highlighted row once while $keys is held',
      async ({ init, isNewTab }) => {
        serveHits();
        const opens = recordOpens();
        await openPanel({ term: 'silo' });
        await row(/^Silo/);
        await press('ArrowDown');

        await press('Enter', init);
        expect(await press('Enter', { ...init, repeat: true })).toBe(false);

        expect(opens).toEqual([{ href: '/movies/heretic-2024', isNewTab }]);
      },
    );

    it('should open nothing on the repeats of an Enter pressed before the panel opened', async () => {
      serveHits();
      const opens = recordOpens();
      await openPanel({ term: 'silo' });
      await row(/^Silo/);

      expect(await press('Enter', { repeat: true })).toBe(false);

      expect(opens).toEqual([]);
    });

    it.each([
      { keys: 'Shift+Enter', init: { shiftKey: true } },
      { keys: 'Alt+Enter', init: { altKey: true } },
      { keys: 'Ctrl+Shift+Enter', init: { ctrlKey: true, shiftKey: true } },
    ])('should do nothing on $keys', async ({ init }) => {
      serveHits();
      const opens = recordOpens();
      await openPanel({ term: 'silo' });
      await row(/^Silo/);
      await press('ArrowDown');

      await press('Enter', init);

      expect(opens).toEqual([]);
    });
  });

  describe('Recent', () => {
    const RECENT = [DUNE, DUNE_PEOPLE, DEVS_SEARCH];

    const openRecent = async (
      { recent = RECENT, ...options }: {
        recent?: ReadonlyArray<RecentSearch>;
        type?: SearchType;
        term?: string;
      } = {},
    ) => {
      storeRecentSearches(recent);
      const stores = await openPanel(options);
      field().focus();
      return stores;
    };

    const recentNames = async () =>
      within(await section('Recent')).getAllByRole('link')
        .map((link) => link.textContent?.trim());

    it('should list the searches below the results, each with its type but Shows & Movies', async () => {
      serveHits();
      await openRecent({ term: 'silo' });
      await row(/^Silo/);

      expect(sectionNames()).toEqual(['Results', 'Recent']);
      expect(await recentNames()).toEqual([
        'dune',
        'dune in People',
        'devs in Shows',
      ]);
      expect(await row('dune in People')).toHaveAttribute(
        'href',
        '/search/people?query=dune',
      );
    });

    it('should show and highlight a search whose term holds half an emoji', async () => {
      const term = 'dune \ud83d';
      await openRecent({ recent: [{ term, type: 'media' }] });

      expect(await recentNames()).toEqual([term]);
      await press('ArrowUp');
      expect(highlighted()).toBe(await row(term));
    });

    // Chromium leaves a text node of spaces alone out of a link's name.
    it.each([
      { link: 'a search', name: 'dune in People' },
      { link: 'View all', name: 'View all 2 results in Shows & Movies' },
    ])(
      'should hold the space before the type in the text of $link',
      async ({ name }) => {
        serveHits();
        await openRecent({ term: 'silo' });
        const label = (await row(name)).querySelector('.search-link-label');

        const texts = Array.from(
          label?.childNodes ?? [],
          (node) => node.textContent ?? '',
        );
        expect(texts.filter((text) => text.trim() !== '').join(''))
          .toBe(name);
      },
    );

    it('should show no group with no search kept', async () => {
      await openRecent({ recent: [] });
      await row(/^Heretic/);

      expect(sectionNames()).toEqual(['Most searched']);
    });

    it('should show below the height the first results hold as they load', async () => {
      const { requested } = holdRequest({ method: 'get', url: HITS_URL });
      await openRecent({ term: 'silo' });
      await requested;

      expect(sectionNames()).toEqual(['Results', 'Recent']);
      expect((await section('Results')).closest('.trakt-search-panel-section'))
        .toHaveClass('is-loading');
    });

    it('should stay above the no-match line', async () => {
      await openRecent({ term: 'zzcva' });

      const line = await screen.findByText('No matches for “zzcva”.');
      expect(sectionNames()).toEqual(['Recent']);
      expect(follows(await section('Recent'), line)).toBe(true);
    });

    it('should take the highlight after the results and their view-all link', async () => {
      serveHits();
      await openRecent({ term: 'silo' });
      await row(/^Silo/);

      const places = [
        await row(/^Heretic/),
        await row(/^Silo/),
        await row(/^View all/),
        await row('dune'),
        await row('dune in People'),
        await row('devs in Shows'),
        await row(/^Heretic/),
      ];
      for (const place of places) {
        await press('ArrowDown');
        expect(highlighted()).toBe(place);
      }
    });

    it.each([
      { way: 'a click', open: async () => userEvent.click(await row('dune')) },
      {
        way: 'Enter',
        open: async () => {
          await press('ArrowDown');
          expect(highlighted()).toBe(await row('dune'));
          await press('Enter');
        },
      },
    ])('should open the results page of a search on $way', async ({ open }) => {
      const opens = recordOpens();
      await openRecent({ term: 'zzcva' });
      await screen.findByText(/^No matches/);

      await open();

      expect(opens).toEqual([{ href: '/search?query=dune', isNewTab: false }]);
    });

    const highlight = async (name: string | RegExp) => {
      const place = await row(name);
      const index = screen.getAllByRole('link').indexOf(place);
      const keys = Array.from({ length: index + 1 }, () => 'ArrowDown');
      for (const key of keys) await press(key);
      expect(highlighted()).toBe(place);
    };

    // With no match, the Recent rows are the panel's only places.
    const highlightRecent = async (
      { name, recent }: { name: string; recent?: ReadonlyArray<RecentSearch> },
    ) => {
      const stores = await openRecent({ term: 'zzcva', recent });
      await screen.findByText(/^No matches/);
      await highlight(name);
      return stores;
    };

    describe('the remove of a row', () => {
      const removeOf = (search: string) =>
        screen.getByRole('button', { name: `Remove ${search} from Recent` });

      it.each([
        { name: 'dune in People', left: [DUNE, DEVS_SEARCH] },
        { name: 'dune', left: [DUNE_PEOPLE, DEVS_SEARCH] },
      ])(
        'should be named after the whole row of "$name" and remove it alone',
        async ({ name, left }) => {
          const { recent } = await openRecent();
          await section('Recent');

          await userEvent.click(removeOf(name));

          expect(await readKnown(recent)).toEqual(left);
          expect(queryRow(name)).not.toBeInTheDocument();
        },
      );

      describe.each(REMOVALS)('where removal $removal', ({ emulate }) => {
        it.each([
          { neighbour: 'next', name: 'dune in People', next: 'devs in Shows' },
          {
            neighbour: 'previous',
            name: 'devs in Shows',
            next: 'dune in People',
          },
        ])(
          'should give the focus to the $neighbour search',
          async ({ name, next }) => {
            await openRecent();
            await section('Recent');
            emulate();

            await userEvent.click(removeOf(name));

            expect(await row(next)).toHaveFocus();
          },
        );

        it('should give the focus to the field once no search is left', async () => {
          await openRecent({ recent: [DUNE] });
          await section('Recent');
          emulate();

          await userEvent.click(removeOf('dune'));

          expect(queryRow('dune')).not.toBeInTheDocument();
          expect(field()).toHaveFocus();
        });
      });

      it('should drop the highlight of its row, where a press moves no focus', async () => {
        await highlightRecent({ name: 'dune in People' });

        await fireEvent.click(removeOf('dune in People'));

        expect(field()).toHaveFocus();
        expect(field()).not.toHaveAttribute('aria-activedescendant');
      });
    });

    describe.each([
      { name: 'Backspace', key: 'Backspace' },
      { name: 'Del', key: 'Delete' },
    ])('$name', ({ key }) => {
      it.each([
        {
          neighbour: 'next',
          name: 'dune in People',
          next: 'devs in Shows',
          left: [DUNE, DEVS_SEARCH],
        },
        {
          neighbour: 'previous',
          name: 'devs in Shows',
          next: 'dune in People',
          left: [DUNE, DUNE_PEOPLE],
        },
      ])(
        'should remove the highlighted search and highlight the $neighbour one, the focus in the field',
        async ({ name, next, left }) => {
          const { recent } = await highlightRecent({ name });

          expect(await press(key)).toBe(false);

          expect(await readKnown(recent)).toEqual(left);
          expect(queryRow(name)).not.toBeInTheDocument();
          expect(highlighted()).toBe(await row(next));
          expect(field()).toHaveFocus();
        },
      );

      it('should highlight nothing once the last search is removed', async () => {
        await highlightRecent({ name: 'dune', recent: [DUNE] });

        await press(key);

        expect(sectionNames()).toEqual([]);
        expect(field()).not.toHaveAttribute('aria-activedescendant');
        expect(field()).toHaveFocus();
      });

      it('should remove one search a press, however long it is held', async () => {
        const { recent } = await highlightRecent({ name: 'dune' });

        await press(key);
        expect(await press(key, { repeat: true })).toBe(false);
        expect(await press(key, { repeat: true, shiftKey: true })).toBe(false);

        expect(await readKnown(recent)).toEqual([DUNE_PEOPLE, DEVS_SEARCH]);
        expect(highlighted()).toBe(await row('dune in People'));

        await press(key);
        expect(await readKnown(recent)).toEqual([DEVS_SEARCH]);
      });

      it('should delete no text while the press that removed the last search is held', async () => {
        await highlightRecent({ name: 'dune', recent: [DUNE] });

        await press(key);

        expect(await press(key, { repeat: true })).toBe(false);
        expect(await press(key)).toBe(true);
        expect(await press(key, { repeat: true })).toBe(true);
      });

      it.each([
        { name: 'with nothing highlighted', init: {} },
        { name: 'on a result', on: /^Heretic/, init: {} },
        { name: 'with Ctrl', on: 'dune', init: { ctrlKey: true } },
        { name: 'with Shift', on: 'dune', init: { shiftKey: true } },
        {
          name: 'while the field composes text',
          on: 'dune',
          init: { isComposing: true },
        },
      ])('should be the delete of the field $name', async ({ on, init }) => {
        serveHits();
        const { recent } = await openRecent({ term: 'silo' });
        await row(/^Silo/);
        if (on) await highlight(on);
        const before = highlighted();

        expect(await press(key, init)).toBe(true);

        expect(await readKnown(recent)).toEqual(RECENT);
        expect(highlighted()).toBe(before);
      });
    });
  });

  describe('the key hints', () => {
    it.each(
      [
        {
          columns: 'no Column hint with one column',
          type: 'media',
          shown: /^Heretic/,
          count: 0,
        },
        {
          columns: 'a Column hint with two columns',
          type: 'lists',
          shown: 'View all popular lists',
          count: 1,
        },
      ] as const,
    )('should show, with $columns', async ({ type, shown, count }) => {
      await openPanel({ type });
      await row(shown);

      expect(screen.getByText('Remove recent')).toBeInTheDocument();
      expect(screen.queryAllByText('Column')).toHaveLength(count);
    });

    it('should not show on phones', async () => {
      setLayout('phone');
      await openPanel({ type: 'lists' });
      await row('View all popular lists');

      expect(screen.queryByText('Remove recent')).not.toBeInTheDocument();
    });
  });

  it.each([
    { name: 'a row of the empty panel', term: '', shown: /^Heretic/ },
    { name: 'View all', term: 'silo', shown: /^View all/ },
  ])('should add nothing to Recent when $name opens', async (
    { term, shown },
  ) => {
    serveHits();
    recordOpens();
    const { recent } = await openPanel({ term });

    await userEvent.click(await row(shown));

    expect(await readKnown(recent)).toEqual([]);
  });

  it('should add the term to Recent on a middle click of a row', async () => {
    serveHits();
    const { recent } = await openPanel({ term: 'silo' });
    const silo = await row(/^Silo/);

    await fireEvent(silo, new MouseEvent('auxclick', { button: 1 }));

    expect(await readKnown(recent)).toEqual([{ term: 'silo', type: 'media' }]);
  });
});
