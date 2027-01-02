import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import type { ResolvedPathname } from '$app/types';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { POPULAR_LISTS_URL } from '#mocks/data/lists/POPULAR_LISTS_URL.ts';
import { PopularListsResponseMock } from '#mocks/data/lists/response/PopularListsResponseMock.ts';
import { DEVS_SEARCH } from '#mocks/data/search/DEVS_SEARCH.ts';
import { LIST_SEARCH_URL } from '#mocks/data/search/LIST_SEARCH_URL.ts';
import { MEDIA_HITS_RESPONSE } from '#mocks/data/search/MEDIA_HITS_RESPONSE.ts';
import { ListSearchResponseMock } from '#mocks/data/search/response/ListSearchResponseMock.ts';
import { PersonSearchResponseMock } from '#mocks/data/search/response/PersonSearchResponseMock.ts';
import { SearchHereticResponseMock } from '#mocks/data/search/response/SearchHereticResponseMock.ts';
import { SearchSiloResponseMock } from '#mocks/data/search/response/SearchSiloResponseMock.ts';
import { SEARCH_URL } from '#mocks/data/search/SEARCH_URL.ts';
import { ExtendedUserSettingsResponseMock } from '#mocks/data/users/response/ExtendedUserSettingsResponseMock.ts';
import { queryCaptionTag } from '#test/beds/badges/queryCaptionTag.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { hrefsOf } from '#test/beds/dom/hrefsOf.ts';
import { skippedHeadings } from '#test/beds/dom/skippedHeadings.ts';
import { pendingSpinnerOf } from '#test/beds/feedback/pendingSpinnerOf.ts';
import { pendingSpinnersOf } from '#test/beds/feedback/pendingSpinnersOf.ts';
import { listRowNamed } from '#test/beds/lists/listRowNamed.ts';
import { listRowNames } from '#test/beds/lists/listRowNames.ts';
import { cornerTags } from '#test/beds/media/cornerTags.ts';
import { frameGridColumns } from '#test/beds/media/frameGridColumns.ts';
import { posterCardNames } from '#test/beds/media/posterCardNames.ts';
import { posterGrid } from '#test/beds/media/posterGrid.ts';
import { posterGridCells } from '#test/beds/media/posterGridCells.ts';
import { openEyeMenu } from '#test/beds/menus/openEyeMenu.ts';
import { openMenuByClick } from '#test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '#test/beds/menus/pickMenuRadio.ts';
import { pressMenuCheckbox } from '#test/beds/menus/pressMenuCheckbox.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { useWaitForLateRequests } from '#test/beds/query/useWaitForLateRequests.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import {
  pagedResponse,
  type PagedResponseParams,
} from '#test/beds/request/pagedResponse.ts';
import { recordSearches } from '#test/beds/request/recordSearches.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import SearchResultsPageHost from '#test/beds/search/SearchResultsPageHost.svelte';
import { storeRecentSearches } from '#test/beds/store/storeRecentSearches.ts';
import { followNavigations } from '#test/beds/url/followNavigations.svelte.ts';
import { lastPush } from '#test/beds/url/lastPush.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

// The lists that the List search and the popular lists both serve.
const LIST_NAMES = ListSearchResponseMock.map(({ list }) => list?.name);

const PROMPT = 'Search for shows, movies, people and lists.';

function renderPage(
  pathname: ResolvedPathname,
  search: `?${string}` | '' = '',
) {
  followNavigations(pathname, search);

  return renderComponent(SearchResultsPageHost, {
    props: {},
    factory: () => useWaitForLateRequests(),
  });
}

function serveResults(answer: Partial<PagedResponseParams> = {}) {
  servePaged({
    url: SEARCH_URL,
    body: MEDIA_HITS_RESPONSE,
    ...answer,
  });
}

// Opens the page at `search`, and waits for the two hits served.
async function renderReady(
  search: `?${string}`,
  pathname: ResolvedPathname = '/search',
) {
  const rendered = renderPage(pathname, search);
  await waitFor(() =>
    expect(posterGridCells(rendered.container)).toHaveLength(2)
  );

  return rendered;
}

const countOf = (container: HTMLElement) =>
  container.querySelector('.search-count')?.textContent?.trim();
// Recent's heading has the rows' level, so the names are read in the rows' frame.
const listNamesOf = (container: HTMLElement) => {
  const frame = container.querySelector<HTMLElement>('.trakt-list-rows-frame');
  return frame ? listRowNames(frame) : [];
};
const pageLinks = () =>
  screen.queryAllByRole('link', { name: /^(Previous|Next) page$/ });
const recent = () => screen.queryByRole('navigation', { name: 'Recent' });
const recentToggle = () => screen.getByRole('button', { name: 'Recent' });
const recentLabels = () =>
  within(screen.getByRole('navigation', { name: 'Recent' }))
    .getAllByRole('link').map((link) => link.textContent?.trim());
const removeRecent = (search: string) =>
  userEvent.click(
    screen.getByRole('button', { name: `Remove ${search} from Recent` }),
  );
const eye = () => screen.queryByRole('button', { name: 'Fade or hide' });
const listsMenu = () => screen.queryByRole('button', { name: /^Lists: / });
const field = () => screen.getByRole('searchbox', { name: 'Search' });

describe('section: SearchResultsPage', () => {
  describe('without a term to search', () => {
    it.each(
      [
        ['/search', ''],
        ['/search/shows', ''],
        ['/search/movies', '?fade=watched'],
        ['/search', '?query=a'],
        ['/search', '?query=+a+&page=3'],
        ['/search/people', ''],
        ['/search/people', '?query=a'],
        ['/search/lists', '?query=a'],
      ] as const,
    )(
      'should show the prompt alone on %s%s, and read nothing',
      async (pathname, search) => {
        const requests = await captureRequests(async () => {
          const { container, hooks } = renderPage(pathname, search);
          await (await hooks)();

          expect(screen.getByText(PROMPT)).toBeInTheDocument();
          expect(countOf(container)).toBeUndefined();
          expect(pageLinks()).toEqual([]);
          expect(pendingSpinnerOf(container)).toBeNull();
          expect(recent()).not.toBeInTheDocument();
          expect(document.title).toBe('Search · Trakt Classic');
        }, { pathIncludes: '/search/' });

        expect(requests).toEqual([]);
      },
    );

    it('should read no popular lists for a one-character term, and show no Lists menu', async () => {
      const requests = await captureRequests(async () => {
        const { hooks } = renderPage(
          '/search/lists',
          '?query=a&type=official',
        );
        await (await hooks)();
      }, { pathIncludes: '/lists/popular/' });

      expect(requests).toEqual([]);
      expect(listsMenu()).not.toBeInTheDocument();
    });
  });

  it.each(
    [
      { pathname: '/search', search: '?query=silo', hasEye: true },
      { pathname: '/search', search: '', hasEye: true },
      { pathname: '/search/shows', search: '', hasEye: true },
      { pathname: '/search/movies', search: '', hasEye: true },
      { pathname: '/search/people', search: '', hasEye: false },
      { pathname: '/search/people', search: '?query=silo', hasEye: false },
      { pathname: '/search/lists', search: '', hasEye: false },
      { pathname: '/search/lists', search: '?query=silo', hasEye: false },
    ] as const,
  )(
    'should show the eye on the media types alone, on $pathname, search $search',
    ({ pathname, search, hasEye }) => {
      serveResults({ body: [] });
      renderPage(pathname, search);

      expect(eye() !== null).toBe(hasEye);
    },
  );

  describe('with a term', () => {
    it.each(
      [
        { pathname: '/search', path: '/search/movie,show' },
        { pathname: '/search/shows', path: '/search/show' },
        { pathname: '/search/movies', path: '/search/movie' },
      ] as const,
    )(
      'should draw the hits of $path on $pathname in their order',
      async ({ pathname, path }) => {
        serveResults({ itemCount: 1234 });

        const requests = await captureRequests(async () => {
          const { container } = renderPage(pathname, '?query=+silo+');
          await waitFor(() =>
            expect(posterCardNames(container)).toEqual(['Silo', 'Heretic'])
          );

          expect(countOf(container)).toBe('1,234 results');
          expect(document.title).toBe('Results for silo · Trakt Classic');
        }, { pathIncludes: '/search/' });

        expect(requests).toEqual([`GET ${path}`]);
      },
    );

    it('should skip no heading level from the label to Recent and the hits', async () => {
      storeRecentSearches([{ term: 'devs', type: 'media' }]);
      serveResults();
      const { container } = await renderReady('?query=silo');
      const grid = within(posterGrid(container));

      expect(screen.getByRole('heading', { level: 3, name: 'Recent' }))
        .toBeInTheDocument();
      expect(grid.getAllByRole('heading', { level: 3 })).toHaveLength(2);
      expect(skippedHeadings()).toEqual([]);
    });

    it('should lay the hits in the global poster columns, each with its caption', async () => {
      serveResults();
      const { container } = await renderReady('?query=silo');

      expect(posterGrid(container)).toHaveAttribute('data-variant', 'frame');
      expect(frameGridColumns(posterGrid(container)))
        .toEqual(['', '', '', '', '']);
      expect(cornerTags(container)).toEqual(['15 episodes', '1h 51m']);
    });

    it('should link the pages either side from the title and the bottom, the eye and a param the page does not know kept', async () => {
      serveResults({ page: 2, pageCount: 3 });
      await renderReady(
        '?query=the+last&page=2&fade=watched&ref=feed',
        '/search/shows',
      );

      expect(hrefsOf('Previous page')).toEqual([
        '/search/shows?query=the+last&fade=watched&ref=feed',
        '/search/shows?query=the+last&fade=watched&ref=feed',
      ]);
      expect(hrefsOf('Next page')).toEqual([
        '/search/shows?query=the+last&page=3&fade=watched&ref=feed',
        '/search/shows?query=the+last&page=3&fade=watched&ref=feed',
      ]);
    });

    it('should trim a padded term in the links to the pages either side', async () => {
      serveResults({ page: 2, pageCount: 3 });
      await renderReady('?query=+silo+&page=2');

      expect(hrefsOf('Previous page')).toEqual([
        '/search?query=silo',
        '/search?query=silo',
      ]);
      expect(hrefsOf('Next page')).toEqual([
        '/search?query=silo&page=3',
        '/search?query=silo&page=3',
      ]);
    });

    it('should show the spinner until the first page is read, with no count and no links', async () => {
      serveResults({ pageCount: 3 });
      const first = holdRequest({ method: 'get', url: SEARCH_URL });
      const { container } = renderPage('/search', '?query=silo');
      await first.requested;

      expect(pendingSpinnerOf(container)).not.toBeNull();
      expect(screen.queryByText(PROMPT)).not.toBeInTheDocument();
      expect(countOf(container)).toBeUndefined();
      expect(pageLinks()).toEqual([]);

      first.release();

      await waitFor(() => expect(posterGridCells(container)).toHaveLength(2));
      expect(pendingSpinnerOf(container)).toBeNull();
    });

    it.each(
      [
        { pathname: '/search', url: SEARCH_URL },
        { pathname: '/search/people', url: SEARCH_URL },
        { pathname: '/search/lists', url: LIST_SEARCH_URL },
      ] as const,
    )(
      'should say that nothing matches the term on $pathname, with no count and no margin',
      async ({ pathname, url }) => {
        servePaged({ url, body: [], itemCount: 0, pageCount: 0 });
        const { container } = renderPage(pathname, '?query=zzz');

        const box = await screen.findByText('No results for “zzz”.');
        expect(box.closest('.trakt-status-frame'))
          .not.toHaveClass('has-margin');
        expect(countOf(container)).toBeUndefined();
        expect(pageLinks()).toEqual([]);
      },
    );

    it('should keep the count and the links, in the title and at the bottom, of a page that a hide emptied', async () => {
      serveResults({
        body: SearchHereticResponseMock,
        page: 2,
        pageCount: 3,
        itemCount: 80,
      });
      const { container } = renderPage(
        '/search',
        '?query=heretic&page=2&hide=watched',
      );

      expect(
        await screen.findByText('Nothing on this page matches these filters.'),
      ).toBeInTheDocument();
      expect(countOf(container)).toBe('80 results');
      expect(hrefsOf('Previous page')).toEqual([
        '/search?query=heretic&hide=watched',
        '/search?query=heretic&hide=watched',
      ]);
      expect(hrefsOf('Next page')).toEqual([
        '/search?query=heretic&page=3&hide=watched',
        '/search?query=heretic&page=3&hide=watched',
      ]);
    });

    it.each([
      {
        name: 'the filters match nothing when a hide emptied the only page',
        body: SearchHereticResponseMock,
        text: 'Nothing matches these filters.',
      },
      {
        name: 'nothing matches the term when a hide meets no results',
        body: [],
        text: 'No results for “heretic”.',
      },
    ])('should say that $name', async ({ body, text }) => {
      serveResults({ body });
      renderPage('/search', '?query=heretic&hide=rated');

      expect(await screen.findByText(text)).toBeInTheDocument();
    });

    it('should move a page past the last to the last one', async () => {
      serveResults({ body: [], page: 9, pageCount: 3 });
      renderPage('/search', '?query=silo&page=9');

      await waitFor(() =>
        expect(lastReplace()).toBe('/search?query=silo&page=3')
      );
    });
  });

  it.each(
    [
      {
        pathname: '/search',
        search: '?query=silo',
        url: SEARCH_URL,
        body: MEDIA_HITS_RESPONSE,
        namesOf: posterCardNames,
        names: ['Silo', 'Heretic'],
      },
      {
        pathname: '/search/lists',
        search: '?query=best',
        url: LIST_SEARCH_URL,
        body: ListSearchResponseMock,
        namesOf: listNamesOf,
        names: LIST_NAMES,
      },
      {
        pathname: '/search/lists',
        search: '',
        url: POPULAR_LISTS_URL,
        body: PopularListsResponseMock,
        namesOf: listNamesOf,
        names: LIST_NAMES,
      },
    ] as const,
  )(
    'should show the results once a failed read is retried, on $pathname, search $search',
    async ({ pathname, search, url, body, namesOf, names }) => {
      servePaged({ url, body });
      failOnce(url);
      const { container } = renderPage(pathname, search);

      await userEvent.click(
        await screen.findByRole('button', { name: 'Retry' }),
      );

      await waitFor(() => expect(namesOf(container)).toEqual(names));
    },
  );

  describe('the People results of a term', () => {
    const servePeople = (answer: Partial<PagedResponseParams> = {}) =>
      serveResults({ body: PersonSearchResponseMock, ...answer });

    it('should draw the people found, in the global poster columns', async () => {
      servePeople({ itemCount: 42 });

      const requests = await captureRequests(async () => {
        const { container } = renderPage('/search/people', '?query=+grant+');
        await waitFor(() =>
          expect(posterCardNames(container)).toEqual(['Hugh Grant'])
        );

        expect(posterGrid(container)).toHaveAttribute('data-variant', 'frame');
        expect(frameGridColumns(posterGrid(container)))
          .toEqual(['', '', '', '', '']);
        expect(countOf(container)).toBe('42 results');
        expect(document.title).toBe('Results for grant · Trakt Classic');
      }, { pathIncludes: '/search/' });

      expect(requests).toEqual(['GET /search/person']);
    });

    it("should link the pages either side from the title and the bottom, without the eye's value", async () => {
      servePeople({ page: 2, pageCount: 3 });
      const { container } = renderPage(
        '/search/people',
        '?query=grant&page=2&fade=watched',
      );
      await waitFor(() => expect(posterGridCells(container)).toHaveLength(1));

      expect(hrefsOf('Previous page')).toEqual([
        '/search/people?query=grant',
        '/search/people?query=grant',
      ]);
      expect(hrefsOf('Next page')).toEqual([
        '/search/people?query=grant&page=3',
        '/search/people?query=grant&page=3',
      ]);
    });
  });

  describe('the Lists results of a term', () => {
    const serveLists = (answer: Partial<PagedResponseParams> = {}) =>
      servePaged({
        url: LIST_SEARCH_URL,
        body: ListSearchResponseMock,
        ...answer,
      });

    it('should draw the lists found as rows, with no Lists menu', async () => {
      serveLists({ itemCount: 42 });

      const requests = await captureRequests(async () => {
        const { container } = renderPage(
          '/search/lists',
          '?query=+best+&type=official',
        );
        await waitFor(() => expect(listNamesOf(container)).toEqual(LIST_NAMES));

        expect(countOf(container)).toBe('42 results');
        expect(document.title).toBe('Results for best · Trakt Classic');
        expect(listsMenu()).not.toBeInTheDocument();
      }, { pathIncludes: '/search/' });

      expect(requests).toEqual(['GET /search/list']);
    });

    it("should tag the viewer's own List Me, and no other", async () => {
      const [own, other] = ListSearchResponseMock;
      serveLists({
        body: [
          {
            ...own,
            list: { ...own?.list, user: ExtendedUserSettingsResponseMock.user },
          },
          other,
        ],
      });
      renderPage('/search/lists', '?query=best');

      await waitFor(() =>
        expect(queryCaptionTag('Me')).toHaveAttribute('data-color', 'me')
      );
      expect(listRowNamed(assertDefined(own?.list?.name)))
        .toContainElement(queryCaptionTag('Me'));
    });

    it('should link the pages either side from the title and the bottom, the term alone', async () => {
      serveLists({ page: 2, pageCount: 3 });
      const { container } = renderPage(
        '/search/lists',
        '?query=best&type=official&page=2&fade=watched',
      );
      await waitFor(() => expect(listNamesOf(container)).toEqual(LIST_NAMES));

      expect(hrefsOf('Previous page')).toEqual([
        '/search/lists?query=best',
        '/search/lists?query=best',
      ]);
      expect(hrefsOf('Next page')).toEqual([
        '/search/lists?query=best&page=3',
        '/search/lists?query=best&page=3',
      ]);
    });
  });

  describe('the popular lists of Lists without a term', () => {
    const servePopular = (answer: Partial<PagedResponseParams> = {}) =>
      servePaged({
        url: POPULAR_LISTS_URL,
        body: PopularListsResponseMock,
        ...answer,
      });

    it.each(
      [
        { search: '', path: 'all', menu: 'Lists: All lists', kept: '' },
        {
          search: '?type=personal',
          path: 'personal',
          menu: 'Lists: Personal',
          kept: 'type=personal&',
        },
        {
          search: '?type=official',
          path: 'official',
          menu: 'Lists: Official',
          kept: 'type=official&',
        },
      ] as const,
    )(
      'should draw the popular lists of the type $path, paged from the bottom alone',
      async ({ search, path, menu, kept }) => {
        servePopular({ pageCount: 3, itemCount: 80 });

        const requests = await captureRequests(async () => {
          const { container } = renderPage('/search/lists', search);
          await waitFor(() =>
            expect(listNamesOf(container)).toEqual(LIST_NAMES)
          );

          expect(countOf(container)).toBeUndefined();
          expect(hrefsOf('Next page')).toEqual([
            `/search/lists?${kept}page=2`,
          ]);
          expect(listsMenu()).toHaveAccessibleName(menu);
          expect(document.title).toBe('Search · Trakt Classic');
          expect(recent()).not.toBeInTheDocument();
        }, { pathIncludes: '/lists/popular/' });

        expect(requests).toEqual([`GET /lists/popular/${path}`]);
      },
    );

    it("should read the URL's page, without the eye's value on its links", async () => {
      const searches = recordSearches(
        POPULAR_LISTS_URL,
        () =>
          pagedResponse({
            body: PopularListsResponseMock,
            page: 2,
            pageCount: 3,
          }),
      );
      const { container } = renderPage(
        '/search/lists',
        '?type=official&page=2&fade=watched',
      );
      await waitFor(() => expect(listNamesOf(container)).toEqual(LIST_NAMES));

      expect(searches.map((search) => search.get('page'))).toEqual(['2']);
      expect(hrefsOf('Previous page')).toEqual(['/search/lists?type=official']);
      expect(hrefsOf('Next page')).toEqual([
        '/search/lists?type=official&page=3',
      ]);
    });

    it("should show the title's spinner and the menu while they load, with no bottom bar", async () => {
      const first = holdRequest({ method: 'get', url: POPULAR_LISTS_URL });
      const { container } = renderPage('/search/lists', '?page=2');
      await first.requested;

      expect(pendingSpinnersOf(container)).toHaveLength(1);
      expect(listsMenu()).toBeInTheDocument();
      expect(screen.queryByText(PROMPT)).not.toBeInTheDocument();
      expect(pageLinks()).toEqual([]);
    });

    it('should show the prompt beside the menu when there are none', async () => {
      servePopular({ body: [], itemCount: 0, pageCount: 0 });
      renderPage('/search/lists');

      expect(await screen.findByText(PROMPT)).toBeInTheDocument();
      expect(listsMenu()).toBeInTheDocument();
      expect(pageLinks()).toEqual([]);
    });

    it('should open the first page of the kind picked at the top, the menu kept', async () => {
      stubClientRects();
      servePopular({ pageCount: 3 });
      const { container, hooks } = renderPage('/search/lists', '?page=2');
      await waitFor(() => expect(listNamesOf(container)).toEqual(LIST_NAMES));
      const trigger = listsMenu();
      const official = recordSearches(
        POPULAR_LISTS_URL.replace(':type', 'official'),
        () => pagedResponse({ body: PopularListsResponseMock, pageCount: 3 }),
      );

      await openMenuByClick('Lists: All lists', 'Lists');
      await pickMenuRadio('Official');
      await (await hooks)();

      expect(lastReplace()).toBe('/search/lists?type=official');
      expect(official.map((search) => search.get('page'))).toEqual(['1']);
      expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith(0, 0);
      expect(listsMenu()).toBe(trigger);
      expect(trigger).toHaveAccessibleName('Lists: Official');
    });

    it('should hide the menu once a term is sent, and search every kind for it', async () => {
      servePopular();
      servePaged({ url: LIST_SEARCH_URL, body: ListSearchResponseMock });
      const { hooks } = renderPage('/search/lists', '?type=official');
      const waitForLateRequests = await hooks;
      expect(listsMenu()).toBeInTheDocument();

      await userEvent.type(field(), 'best{Enter}');
      await waitForLateRequests();

      expect(lastReplace()).toBe('/search/lists?query=best');
      expect(listsMenu()).not.toBeInTheDocument();
    });
  });

  describe('a change of page, term or type', () => {
    it('should keep the count and the links while the next page loads', async () => {
      serveResults({ pageCount: 3, itemCount: 80 });
      const { container } = await renderReady('?query=silo');
      const second = holdRequest({ method: 'get', url: SEARCH_URL });

      await goto(resolve('/search?query=silo&page=2'));
      await second.requested;

      expect(countOf(container)).toBe('80 results');
      expect(hrefsOf('Next page')).toEqual(['/search?query=silo&page=3']);
      expect(pendingSpinnerOf(container)).not.toBeNull();
    });

    it.each(
      [
        '/search?query=devs',
        '/search/shows?query=silo',
        '/search/people?query=silo',
        '/search/lists?query=silo',
      ] as const,
    )(
      'should drop the count and the links while %s loads',
      async (href) => {
        serveResults({ pageCount: 3, itemCount: 80 });
        const { container } = await renderReady('?query=silo');
        const other = holdRequest({ method: 'get', url: SEARCH_URL });

        await goto(resolve(href));
        await other.requested;

        expect(countOf(container)).toBeUndefined();
        expect(pageLinks()).toEqual([]);
      },
    );

    it('should drop the count and the links on the way back to the prompt', async () => {
      serveResults({ pageCount: 3, itemCount: 80 });
      const { container } = await renderReady('?query=silo');

      await goto(resolve('/search'));

      expect(await screen.findByText(PROMPT)).toBeInTheDocument();
      expect(countOf(container)).toBeUndefined();
      expect(pageLinks()).toEqual([]);
    });

    it('should read page 1 alone of a type picked on a later page', async () => {
      stubClientRects();
      const searches = recordSearches(
        SEARCH_URL,
        () => pagedResponse({ body: SearchSiloResponseMock, pageCount: 3 }),
      );
      const { container, hooks } = renderPage(
        '/search',
        '?query=silo&page=2&fade=watched',
      );
      await waitFor(() => expect(posterCardNames(container)).toEqual(['Silo']));

      await openMenuByClick('Type: Shows & Movies', 'Type');
      await pickMenuRadio('Shows');
      await (await hooks)();

      expect(lastPush()).toBe('/search/shows?query=silo&fade=watched');
      expect(searches.map((search) => search.get('page'))).toEqual(['2', '1']);
    });

    it('should search the term sent from the prompt, the field and its focus kept', async () => {
      serveResults();
      const { container } = renderPage('/search');
      const shown = field();

      await userEvent.type(shown, 'silo{Enter}');

      await waitFor(() => expect(posterGridCells(container)).toHaveLength(2));
      expect(lastReplace()).toBe('/search?query=silo');
      expect(field()).toBe(shown);
      expect(shown).toHaveFocus();
    });

    it('should open the results of a new term at the top, the focus kept in the field', async () => {
      serveResults();
      await renderReady('?query=silo');
      const shown = field();
      await userEvent.clear(shown);

      await userEvent.type(shown, 'devs{Enter}');
      await waitFor(() => expect(lastReplace()).toBe('/search?query=devs'));

      expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith(0, 0);
      expect(shown).toHaveFocus();
    });

    it('should keep the text typed but not sent across a page change', async () => {
      serveResults({ pageCount: 3 });
      await renderReady('?query=silo');
      const shown = field();
      await userEvent.type(shown, ' draft');
      serveResults({ page: 2, pageCount: 3 });

      await goto(resolve('/search?query=silo&page=2'));
      await screen.findAllByRole('link', { name: 'Previous page' });

      expect(field()).toBe(shown);
      expect(shown).toHaveValue('silo draft');
      expect(shown).toHaveFocus();
    });

    it.each(['shows', 'people', 'lists'])(
      'should keep the text typed but not sent across a change to the type %s',
      async (type) => {
        serveResults();
        const { hooks } = await renderReady('?query=silo');
        const waitForLateRequests = await hooks;
        const shown = field();
        await userEvent.type(shown, ' draft');
        serveResults({ body: [] });

        await goto(resolve(`/search/${type}?query=silo`));
        await waitForLateRequests();

        expect(screen.getByText('No results for “silo”.')).toBeInTheDocument();
        expect(field()).toBe(shown);
        expect(shown).toHaveValue('silo draft');
        expect(shown).toHaveFocus();
      },
    );

    it.each(
      [
        '/search?query=silo&page=2',
        '/search/shows?query=silo',
        '/search/people?query=silo',
        '/search/lists?query=silo',
        '/search/lists',
        '/search',
      ] as const,
    )('should keep Recent collapsed on the way to %s', async (href) => {
      serveResults({ pageCount: 3 });
      const { hooks } = await renderReady('?query=silo');
      await userEvent.click(recentToggle());

      await goto(resolve(href));
      await (await hooks)();

      expect(recentToggle()).toHaveAttribute('aria-expanded', 'false');
    });
  });

  it.each(
    [
      { search: '?query=silo&page=2', press: 'Fade Watched', param: 'fade' },
      { search: '?query=silo&page=2', press: 'Hide Watched', param: 'hide' },
    ] as const,
  )(
    'should keep the page and the scroll when $press is pressed, and read nothing again',
    async ({ search, press, param }) => {
      stubClientRects();
      const searches = recordSearches(
        SEARCH_URL,
        () => pagedResponse({ body: SearchSiloResponseMock, pageCount: 3 }),
      );
      const { container, hooks } = renderPage('/search', search);
      await waitFor(() => expect(posterCardNames(container)).toEqual(['Silo']));

      await openEyeMenu();
      await pressMenuCheckbox(press);
      await (await hooks)();

      expect(lastReplace()).toBe(`/search?query=silo&page=2&${param}=watched`);
      expect(searches).toHaveLength(1);
      expect(window.scrollTo).not.toHaveBeenCalled();
    },
  );

  describe('Recent', () => {
    it.each(
      [
        {
          pathname: '/search',
          body: SearchSiloResponseMock,
          added: 'silo',
        },
        {
          pathname: '/search/movies',
          body: SearchHereticResponseMock,
          added: 'silo in Movies',
        },
        {
          pathname: '/search/people',
          body: PersonSearchResponseMock,
          added: 'silo in People',
        },
        {
          pathname: '/search/lists',
          body: ListSearchResponseMock,
          added: 'silo in Lists',
        },
      ] as const,
    )('should add the term with the type of $pathname', async (
      { pathname, body, added },
    ) => {
      storeRecentSearches([DEVS_SEARCH]);
      serveResults({ body });

      const { hooks } = renderPage(pathname, '?query=silo');
      await (await hooks)();

      expect(recentLabels()).toEqual([added, 'devs in Shows']);
    });

    it('should add nothing for a term too short to search', async () => {
      storeRecentSearches([DEVS_SEARCH]);
      renderPage('/search', '?query=a');

      await waitNegativeClaim();

      expect(recentLabels()).toEqual(['devs in Shows']);
    });

    it('should leave a removed term out on the other pages of its results', async () => {
      storeRecentSearches([DEVS_SEARCH]);
      serveResults({ pageCount: 3 });
      const { hooks } = await renderReady('?query=silo');
      await removeRecent('silo');

      await goto(resolve('/search?query=silo&page=2'));
      await (await hooks)();

      expect(recentLabels()).toEqual(['devs in Shows']);
    });

    it('should add a removed term again after a type change and back', async () => {
      serveResults();
      const { hooks } = await renderReady('?query=silo');
      await removeRecent('silo');

      await goto(resolve('/search/shows?query=silo'));
      await (await hooks)();
      await goto(resolve('/search?query=silo'));
      await (await hooks)();

      expect(recentLabels()).toEqual(['silo', 'silo in Shows']);
    });
  });
});
