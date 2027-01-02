import { page } from '$app/state';
import { pagers } from '$test/beds/pagination/pagers.ts';
import { cardArtOf } from '$test/beds/media/cardArtOf.ts';
import { posterGrid } from '$test/beds/media/posterGrid.ts';
import { posterGridColumns } from '$test/beds/media/posterGridColumns.ts';
import { rankBadges } from '$test/beds/media-card/rankBadges.ts';
import { posterGridCells } from '$test/beds/media/posterGridCells.ts';
import { posterCardNames } from '$test/beds/media/posterCardNames.ts';
import { applyTerm } from '$test/beds/forms/applyTerm.ts';
import { countStat } from '$test/beds/stats/countStat.ts';
import { countStats } from '$test/beds/stats/countStats.ts';
import { countStatTexts } from '$test/beds/stats/countStatTexts.ts';
import { queryCountStat } from '$test/beds/stats/queryCountStat.ts';
import { useInvalidator } from '$lib/features/query/useInvalidator.ts';
import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { OFF_MENU_LIST_SORT } from '$mocks/data/lists/OFF_MENU_LIST_SORT.ts';
import { WatchlistPreviewResponseMock } from '$mocks/data/sync/response/WatchlistPreviewResponseMock.ts';
import { PartlyWatchedWatchlistResponseMock } from '$mocks/data/users/response/PartlyWatchedWatchlistResponseMock.ts';
import { ExtendedUserSettingsMappedMock } from '$mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { FAVORITES_PATH } from '$mocks/data/users/FAVORITES_PATH.ts';
import { FavoritedMediaResponseMock } from '$mocks/data/users/response/FavoritedMediaResponseMock.ts';
import { WatchedWatchlistResponseMock } from '$mocks/data/users/response/WatchedWatchlistResponseMock.ts';
import { USER_FAVORITES_URL } from '$mocks/data/users/USER_FAVORITES_URL.ts';
import { USER_WATCHLIST_URL } from '$mocks/data/users/USER_WATCHLIST_URL.ts';
import { WATCHLIST_PATH } from '$mocks/data/users/WATCHLIST_PATH.ts';
import { server } from '$mocks/server.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { expectOneSection } from '$test/beds/dom/expectOneSection.ts';
import { expectNothingMatches } from '$test/beds/lists/expectNothingMatches.ts';
import { renderLatePage } from '$test/beds/lists/renderLatePage.ts';
import { openEyeMenu } from '$test/beds/menus/openEyeMenu.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { pressMenuCheckbox } from '$test/beds/menus/pressMenuCheckbox.ts';
import { readCheckedMenuRow } from '$test/beds/menus/readCheckedMenuRow.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdResponse } from '$test/beds/request/holdResponse.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import {
  pagedResponse,
  type PagedResponseParams,
} from '$test/beds/request/pagedResponse.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { serveTwoPages } from '$test/beds/request/serveTwoPages.ts';
import { fakeReadGrace } from '$test/beds/store/fakeReadGrace.ts';
import { isTriggerChanged } from '$test/beds/subnav/isTriggerChanged.ts';
import { expectOneReplace } from '$test/beds/url/expectOneReplace.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { http } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import BuiltInListPage from './BuiltInListPage.svelte';

const SLUG = ExtendedUserSettingsMappedMock.slug;

const PATHS = { watchlist: WATCHLIST_PATH, favorites: FAVORITES_PATH } as const;

type RenderPageParams =
  & { list?: keyof typeof PATHS; defaultSort?: SortParam<string> }
  & (
    | { search?: string; follows?: never }
    // page.url then follows each replace the page makes from `search`.
    | { search?: `?${string}`; follows: true }
  );

async function renderPage(
  { list = 'watchlist', defaultSort, search, follows }: RenderPageParams = {},
) {
  if (follows) {
    followNavigations(PATHS[list], search);
  } else {
    openAt(`${PATHS[list]}${search ?? ''}`);
  }
  const { container, userLoaded, hooks } = renderComponent(BuiltInListPage, {
    props: { list, slug: SLUG, defaultSort },
    factory: () => ({
      waitForLateRequests: useWaitForLateRequests(),
      invalidate: useInvalidator().invalidate,
    }),
  });
  await userLoaded;

  return { container, ...await hooks };
}

function serveFavorites(params: PagedResponseParams) {
  servePaged({ url: USER_FAVORITES_URL, ...params });
}

function serveWatchlist(params: PagedResponseParams) {
  servePaged({ url: USER_WATCHLIST_URL, ...params });
}

type PickFromParams = { trigger: string; menu: string; row: string };

async function pickFrom({ trigger, menu, row }: PickFromParams) {
  await openMenuByClick(trigger, menu);
  await pickMenuRadio(row);
}

describe('section: BuiltInListPage', () => {
  beforeEach(() => {
    stubClientRects();
  });

  it.each(
    [
      { list: 'watchlist', name: 'Watchlist' },
      { list: 'favorites', name: 'Favorites' },
    ] as const,
  )(
    'should keep the title bar of $list its one section heading, with no level skipped',
    async ({ list, name }) => {
      const { container } = await renderPage({ list });
      await waitFor(() =>
        expect(posterGridCells(container)).not.toHaveLength(0)
      );

      expectOneSection(name);
    },
  );

  describe('favorites', () => {
    it('should title the document Favorites', async () => {
      await renderPage({ list: 'favorites' });

      expect(document.title).toBe('Favorites · Trakt Classic');
    });

    it('should show a card for each favourite, under its title bar', async () => {
      const { container } = await renderPage({ list: 'favorites' });

      await waitFor(() =>
        expect(posterGridCells(container)).toHaveLength(
          FavoritedMediaResponseMock.length,
        )
      );
      expect(screen.getByRole('link', { name: 'Favorites' })).toHaveAttribute(
        'href',
        `/users/${SLUG}/favorites`,
      );
      expect(screen.getByText('My favorite TV shows and movies.'))
        .toBeInTheDocument();
    });

    it("should badge each card with its favourite's rank", async () => {
      const { container } = await renderPage({ list: 'favorites' });

      await waitFor(() => expect(rankBadges(container)).toEqual(['1', '4']));
    });

    it("should set each card's favourite quick-icon on", async () => {
      await renderPage({ list: 'favorites' });

      const icons = await Promise.all(
        ['Heretic', 'Silo'].map((title) =>
          screen.findByRole('button', {
            name: `Remove "${title}" from your Favorites`,
          })
        ),
      );
      icons.forEach((icon) => expect(icon).toHaveClass('is-selected'));
    });

    it('should show the empty text for no favourites', async () => {
      serveFavorites({ body: [] });
      await renderPage({ list: 'favorites' });

      expect(await screen.findByText('You have no favorites yet.'))
        .toBeVisible();
    });

    it("should send the genre menu's pick as the favourites' genres param", async () => {
      const searches = recordSearches(
        USER_FAVORITES_URL,
        FavoritedMediaResponseMock,
      );
      await renderPage({ list: 'favorites', follows: true });

      await pickFrom({
        trigger: 'Genre: All Genres',
        menu: 'Genre',
        row: 'Drama',
      });

      await waitFor(() =>
        expect(searches.map((search) => search.get('genres'))).toContain(
          'drama',
        )
      );
    });

    it('should draw no Pagination, the favourites being one page', async () => {
      serveFavorites({
        body: FavoritedMediaResponseMock,
        pageCount: 3,
        itemCount: 300,
      });
      const { container } = await renderPage({ list: 'favorites' });

      await waitFor(() =>
        expect(posterGridCells(container)).toHaveLength(
          FavoritedMediaResponseMock.length,
        )
      );
      expect(pagers()).toEqual([]);
    });
    it.each([
      { filter: 'a term no title holds', search: '?terms=lamb' },
      { filter: 'a Hide', search: '?hide=watched' },
    ])(
      'should give the filtered copy and show every figure at zero when $filter leaves nothing',
      async ({ search }) => {
        serveFavorites({ body: [WatchedWatchlistResponseMock.at(0)] });
        const { container } = await renderPage({ list: 'favorites', search });

        await expectNothingMatches(container);
      },
    );

    it('should show the favourites that hold a term, and count what it leaves', async () => {
      serveFavorites({ body: PartlyWatchedWatchlistResponseMock });
      const { container } = await renderPage({
        list: 'favorites',
        search: '?terms=devs',
      });

      await waitFor(() => expect(posterCardNames(container)).toEqual(['Devs']));
      await waitFor(() =>
        // 52 by 8 episodes.
        expect(countStatTexts(container)).toEqual([
          '100% Watched 1 / 1 items',
          '6h 56m Runtime',
          '1 Item',
        ])
      );
    });

    it("should hand the toolbar the favourites' watched share", async () => {
      serveFavorites({
        body: PartlyWatchedWatchlistResponseMock,
      });
      await renderPage({ list: 'favorites' });

      await waitFor(() =>
        expect(countStat('Watched')).toHaveTextContent(
          /^66% Watched 2 \/ 3 items$/,
        )
      );
    });

    it('should read the watched share again on a cached genre of the same count', async () => {
      const drama = [
        assertDefined(WatchedWatchlistResponseMock.at(0)),
        assertDefined(WatchlistPreviewResponseMock.at(1)),
        assertDefined(WatchlistPreviewResponseMock.at(2)),
      ];
      server.use(
        http.get(USER_FAVORITES_URL, ({ request }) =>
          pagedResponse({
            body: new URL(request.url).searchParams.get('genres') === 'drama'
              ? drama
              : PartlyWatchedWatchlistResponseMock,
          })),
      );
      await renderPage({ list: 'favorites', follows: true });
      await waitFor(() =>
        expect(countStat('Watched')).toHaveTextContent(
          /^66% Watched 2 \/ 3 items$/,
        )
      );

      await pickFrom({
        trigger: 'Genre: All Genres',
        menu: 'Genre',
        row: 'Drama',
      });
      await waitFor(() =>
        expect(countStat('Watched')).toHaveTextContent(
          /^33% Watched 1 \/ 3 items$/,
        )
      );

      await pickFrom({
        trigger: 'Genre: Drama',
        menu: 'Genre',
        row: 'All Genres',
      });

      await waitFor(() =>
        expect(countStat('Watched')).toHaveTextContent(
          /^66% Watched 2 \/ 3 items$/,
        )
      );
    });
  });

  describe('watchlist', () => {
    it('should title the document Watchlist', async () => {
      await renderPage();

      expect(document.title).toBe('Watchlist · Trakt Classic');
    });

    describe('episode cards', () => {
      it('should draw wide cards in 4, 3, 2 and 1 columns on Episodes, with no phone divider', async () => {
        const { container } = await renderPage({ search: '?display=episode' });

        await screen.findByRole('img', {
          name: 'House of the Dragon 1x01 screenshot',
        });

        const grid = posterGrid(container);
        expect(cardArtOf(container)).toEqual(['fanart']);
        expect(screen.getByRole('link', { name: 'House of the Dragon' }))
          .toHaveAttribute('href', '/shows/house-of-the-dragon');
        expect(grid).toHaveAttribute('data-phone-divider', 'none');
        expect(posterGridColumns(grid)).toEqual(['4', '3', '2', '1']);
      });

      it.each([
        ['All Types', ''],
        ['Shows', '?display=show'],
      ])(
        'should keep posters on %s, in the default columns with the phone divider',
        async (_, search) => {
          const { container } = await renderPage({ search });

          await waitFor(() =>
            expect(cardArtOf(container).length).toBeGreaterThan(0)
          );

          const grid = posterGrid(container);
          expect(new Set(cardArtOf(container))).toEqual(new Set(['poster']));
          expect(grid).toHaveAttribute('data-phone-divider', 'default');
          expect(posterGridColumns(grid)).toEqual(['', '', '', '']);
        },
      );
    });

    it('should badge no card with a rank and add no favourite icon', async () => {
      const { container } = await renderPage();

      await screen.findAllByRole('button', { name: /^Mark .* as watched$/ });
      expect(rankBadges(container)).toEqual([]);
      expect(container.querySelector('[data-action="favorite"]')).toBeNull();
    });

    describe("at the viewer's own order", () => {
      const readItemsAt = (
        { defaultSort, search }: Pick<
          RenderPageParams,
          'defaultSort' | 'search'
        >,
      ) =>
        captureRequests(async () => {
          const { container } = await renderPage({ defaultSort, search });
          await waitFor(() =>
            expect(posterGridCells(container)).not.toHaveLength(0)
          );
        }, { pathIncludes: `${WATCHLIST_PATH}/` });

      it('should read a bare URL in that order', async () => {
        const requests = await readItemsAt({
          defaultSort: { by: 'added', how: 'asc' },
        });

        expect(requests).toEqual([`GET ${WATCHLIST_PATH}/all/added/asc`]);
        expect(isTriggerChanged('Sort: Added Date')).toBe(false);
      });

      it("should read the URL's sort over it", async () => {
        const requests = await readItemsAt({
          defaultSort: { by: 'added', how: 'asc' },
          search: '?sort=title,desc',
        });

        expect(requests).toEqual([`GET ${WATCHLIST_PATH}/all/title/desc`]);
        expect(isTriggerChanged('Sort: Title')).toBe(true);
      });

      it('should lead the sort menu with a key it lacks, as List order', async () => {
        const requests = await readItemsAt({ defaultSort: OFF_MENU_LIST_SORT });

        expect(requests)
          .toEqual([`GET ${WATCHLIST_PATH}/all/imdb_rating/desc`]);
        await openMenuByClick('Sort: List order', 'Sort by');
        expect(readMenuRows('menuitemradio').slice(0, 2))
          .toEqual(['List order', 'Rank']);
        expect(readCheckedMenuRow()).toBe('List order');
      });
    });

    describe('states', () => {
      it("should say it couldn't load the section when the watchlist fails", async () => {
        failOnce(USER_WATCHLIST_URL);
        await renderPage();

        expect(await screen.findByText("Couldn't load this section."))
          .toBeVisible();
      });

      it("should show a card for each of the page's items, under the title bar", async () => {
        const { container } = await renderPage();

        await waitFor(() =>
          expect(posterGridCells(container)).toHaveLength(
            WatchlistPreviewResponseMock.length,
          )
        );
        expect(screen.getByRole('link', { name: 'Watchlist' })).toHaveAttribute(
          'href',
          `/users/${SLUG}/watchlist`,
        );
        expect(
          screen.getByText(
            'Movies, shows, seasons, and episodes I plan to watch.',
          ),
        ).toBeInTheDocument();
      });

      it('should draw the first item as the cover, under the Lists tab', async () => {
        const { container } = await renderPage();

        await waitFor(() =>
          expect(container.querySelector('img[data-position="cover"]'))
            .not.toBeNull()
        );
        expect(screen.getByRole('link', { current: 'page' }))
          .toHaveTextContent('Lists');
      });

      it('should show the empty text for an empty watchlist', async () => {
        serveWatchlist({ body: [] });
        await renderPage();

        expect(await screen.findByText('Your watchlist is empty.'))
          .toBeVisible();
      });

      it.each([
        ['a type filter', '?display=movie'],
        ['a genre filter', '?genres=drama'],
        ['a term', '?terms=silo'],
      ])('should show the filtered empty text under %s', async (_, search) => {
        serveWatchlist({ body: [] });
        await renderPage({ search });

        expect(await screen.findByText('Nothing matches these filters.'))
          .toBeVisible();
      });

      it.each([
        { search: '?hide=watched', pageCount: 1 },
        { search: '?hide=watched', pageCount: 3 },
        { search: '?display=movie&hide=watched', pageCount: 3 },
      ])(
        'should show the filtered empty text once $search removes every card of a watchlist read in $pageCount',
        async ({ search, pageCount }) => {
          serveWatchlist({ body: WatchedWatchlistResponseMock, pageCount });
          await renderPage({ search });

          expect(await screen.findByText('Nothing matches these filters.'))
            .toBeVisible();
          expect(screen.queryByText('Your watchlist is empty.')).toBeNull();
        },
      );

      it('should show the filtered empty text once a hide removes every card of a genre', async () => {
        serveTwoPages({
          url: USER_WATCHLIST_URL,
          first: WatchedWatchlistResponseMock,
          second: [],
        });
        await renderPage({ search: '?genres=drama&hide=watched' });

        expect(await screen.findByText('Nothing matches these filters.'))
          .toBeVisible();
      });

      it('should show the empty text for an empty watchlist under a hide', async () => {
        serveWatchlist({ body: [] });
        await renderPage({ search: '?hide=watched' });

        expect(await screen.findByText('Your watchlist is empty.'))
          .toBeVisible();
      });
    });

    it('should drop a late page in one replace on a Hide, and page, count and time what it leaves', async () => {
      const { container, waitForLateRequests } = await renderLatePage({
        url: USER_WATCHLIST_URL,
        body: PartlyWatchedWatchlistResponseMock,
        renderPage,
      });
      await openEyeMenu();

      await pressMenuCheckbox('Hide Watched');

      await waitFor(() =>
        expect(posterCardNames(container)).toEqual(['Se7en'])
      );
      await waitForLateRequests();
      expectOneReplace();
      expect(lastReplace()).toBe(`${WATCHLIST_PATH}?hide=watched`);
      expect(pagers()).toEqual([]);
      expect(countStat('Item')).toHaveTextContent(/^1 Item$/);
      expect(countStat('Runtime')).toHaveTextContent(/^2h 7m Runtime$/);
    });

    it('should drop a late page in one replace on a term, and page, count and time what it leaves', async () => {
      const { container, waitForLateRequests } = await renderLatePage({
        url: USER_WATCHLIST_URL,
        body: PartlyWatchedWatchlistResponseMock,
        renderPage,
      });

      await applyTerm('Filter by title', 'se7en');

      await waitFor(() =>
        expect(posterCardNames(container)).toEqual(['Se7en'])
      );
      await waitForLateRequests();
      expectOneReplace();
      expect(lastReplace()).toBe(`${WATCHLIST_PATH}?terms=se7en`);
      expect(pagers()).toEqual([]);
      expect(countStatTexts(container)).toEqual(['2h 7m Runtime', '1 Item']);
    });

    it('should settle a write once a Hide is cleared and its whole read has gone', async () => {
      serveWatchlist({ body: PartlyWatchedWatchlistResponseMock });
      const { container, invalidate } = await renderPage({
        search: '?hide=watched',
        follows: true,
      });
      await waitFor(() => expect(posterGridCells(container)).toHaveLength(1));
      await openEyeMenu();
      const { passReadGrace } = fakeReadGrace();

      await pressMenuCheckbox('Hide Watched');
      await waitFor(() => expect(posterGridCells(container)).toHaveLength(3));
      await passReadGrace();

      await expect(invalidate(InvalidateAction.Watchlisted('movie'))).resolves
        .toBeUndefined();
    });

    it('should replace a page past the last with the last page', async () => {
      serveWatchlist({ body: [], page: 5, pageCount: 2, itemCount: 130 });
      await renderPage({ search: '?page=5' });

      await waitFor(() =>
        expect(lastReplace()).toBe(`${WATCHLIST_PATH}?page=2`)
      );
    });

    describe('a page past the last, while the replace is on its way', () => {
      // The mocked navigation never lands, so page 3 stays the page on show.
      async function renderPastLast(listTotalRuntime?: number) {
        serveTwoPages({
          url: USER_WATCHLIST_URL,
          first: PartlyWatchedWatchlistResponseMock,
          second: () =>
            pagedResponse({ body: [], page: 3, pageCount: 1, itemCount: 3 }),
          listTotalRuntime,
        });
        const { waitForLateRequests } = await renderPage({ search: '?page=3' });

        await waitFor(() => expect(lastReplace()).toBe(WATCHLIST_PATH));
        await waitForLateRequests();
      }

      it("should show page 1's total as the runtime", async () => {
        await renderPastLast(1234);

        expect(page.url.search).toBe('?page=3');
        expect(countStat('Runtime')).toHaveTextContent(/^20h 34m Runtime$/);
      });

      it('should show no runtime of its own when no total is sent, its reads settled', async () => {
        await renderPastLast();

        expect(queryCountStat('Runtime')).toBeNull();
      });
    });

    it('should show the runtime that page 1 alone carries on a page opened directly', async () => {
      serveTwoPages({
        url: USER_WATCHLIST_URL,
        first: WatchlistPreviewResponseMock,
        second: WatchlistPreviewResponseMock,
        listTotalRuntime: 654,
      });
      await renderPage({ search: '?page=2' });

      await waitFor(() =>
        expect(countStat('Runtime')).toHaveTextContent(/^10h 54m Runtime$/)
      );
    });

    describe('the stats of a page opened directly', () => {
      async function renderLaterPage(
        first: () => Response | Promise<Response>,
      ) {
        serveTwoPages({
          url: USER_WATCHLIST_URL,
          first,
          second: () =>
            pagedResponse({
              body: PartlyWatchedWatchlistResponseMock,
              page: 2,
              pageCount: 2,
              itemCount: 123,
            }),
        });
        const { container } = await renderPage({ search: '?page=2' });
        await waitFor(() => expect(posterGridCells(container)).toHaveLength(3));

        return container;
      }

      it('should wait for page 1, then show the runtime and the item count together', async () => {
        const firstPage = holdResponse(() =>
          pagedResponse({
            body: PartlyWatchedWatchlistResponseMock,
            pageCount: 2,
            listTotalRuntime: 1234,
          })
        );
        const container = await renderLaterPage(firstPage.answer);
        await firstPage.requested;
        await waitNegativeClaim();
        expect(countStats(container)).toEqual([]);

        firstPage.release();
        await waitFor(() => expect(countStats(container)).not.toEqual([]));

        expect(countStatTexts(container)).toEqual([
          '20h 34m Runtime',
          '123 Items',
        ]);
      });

      it('should show the item count alone once page 1 fails', async () => {
        const container = await renderLaterPage(notFound);

        await waitFor(() =>
          expect(countStatTexts(container)).toEqual(['123 Items'])
        );
      });
    });

    it('should show no watched share and read no later page for one', async () => {
      const searches = recordSearches(USER_WATCHLIST_URL, () =>
        pagedResponse({
          body: WatchlistPreviewResponseMock,
          pageCount: 3,
          itemCount: 250,
        }));
      const { waitForLateRequests } = await renderPage();
      await waitFor(() =>
        expect(countStat('Items')).toHaveTextContent(/^250 Items$/)
      );
      await waitForLateRequests();

      expect(queryCountStat('Watched')).toBeNull();
      expect(searches.map((search) => search.get('page'))).not.toContain('2');
    });

    it('should hold the gear in the toolbar row, leaving the title bar only its title', async () => {
      const { container } = await renderPage();

      const gear = screen.getByRole('button', { name: 'Options' });
      expect(
        container.querySelector('.trakt-subnav-toolbar .trakt-options-row'),
      )
        .toContainElement(gear);
      expect(
        assertDefined(container.querySelector('.trakt-list-title-bar'))
          .querySelectorAll('button'),
      ).toHaveLength(0);
    });

    it("should hand the toolbar the page's counts", async () => {
      serveWatchlist({
        body: PartlyWatchedWatchlistResponseMock,
        itemCount: 3,
      });
      await renderPage();

      await waitFor(() =>
        expect(countStat('Items')).toHaveTextContent(/^3 Items$/)
      );
      // 111 for Heretic, 52 by 8 episodes for Devs and 127 for Se7en.
      await waitFor(() =>
        expect(countStat('Runtime')).toHaveTextContent(/^10h 54m Runtime$/)
      );
    });

    it('should hand the toolbar no likes', async () => {
      serveWatchlist({
        body: PartlyWatchedWatchlistResponseMock,
        itemCount: 3,
      });
      await renderPage();

      await waitFor(() =>
        expect(countStat('Items')).toHaveTextContent(/^3 Items$/)
      );
      expect(queryCountStat('Likes')).toBeNull();
    });
  });
});
