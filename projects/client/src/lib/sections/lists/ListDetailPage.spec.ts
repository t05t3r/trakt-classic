import type { ListRef } from '$lib/requests/models/ListRef.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { FOREIGN_LIST_CASE } from '$mocks/data/lists/FOREIGN_LIST_CASE.ts';
import { OFFICIAL_LIST_CASE } from '$mocks/data/lists/OFFICIAL_LIST_CASE.ts';
import { OFF_MENU_LIST_SORT } from '$mocks/data/lists/OFF_MENU_LIST_SORT.ts';
import { BRAND_MARK_PATH } from '$mocks/data/images/BRAND_MARK_PATH.ts';
import { ForeignListItemsResponseMock } from '$mocks/data/lists/response/ForeignListItemsResponseMock.ts';
import { PartlyWatchedWatchlistResponseMock } from '$mocks/data/users/response/PartlyWatchedWatchlistResponseMock.ts';
import { HERETIC } from '$mocks/data/media-actions/HERETIC.ts';
import { SILO } from '$mocks/data/media-actions/SILO.ts';
import { EpisodeSiloResponseMock } from '$mocks/data/summary/episodes/silo/response/EpisodeSiloResponseMock.ts';
import { SeasonSiloResponseMock } from '$mocks/data/summary/seasons/silo/response/SeasonSiloResponseMock.ts';
import { ShowSiloSeasonFourResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloSeasonFourResponseMock.ts';
import { ExtendedUserSettingsMappedMock } from '$mocks/data/users/mapped/ExtendedUserSettingsMappedMock.ts';
import { OTHER_USER_PROFILE } from '$mocks/data/users/OTHER_USER_PROFILE.ts';
import { pagers } from '$test/beds/pagination/pagers.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { expectOneSection } from '$test/beds/dom/expectOneSection.ts';
import { expectNothingMatches } from '$test/beds/lists/expectNothingMatches.ts';
import { rankBadges } from '$test/beds/media-card/rankBadges.ts';
import { posterCards } from '$test/beds/media/posterCards.ts';
import { posterCardNames } from '$test/beds/media/posterCardNames.ts';
import { posterGridCells } from '$test/beds/media/posterGridCells.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { movieListItem } from '$test/beds/request/movieListItem.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { serveTwoPages } from '$test/beds/request/serveTwoPages.ts';
import { showListItem } from '$test/beds/request/showListItem.ts';
import { countStat } from '$test/beds/stats/countStat.ts';
import { isGearDotted } from '$test/beds/subnav/isGearDotted.ts';
import { isTriggerChanged } from '$test/beds/subnav/isTriggerChanged.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import ListDetailPage from './ListDetailPage.svelte';

const SLUG = ExtendedUserSettingsMappedMock.slug;

// The foreign List under the signed-in user's slug.
const OWN_LIST = {
  ...FOREIGN_LIST_CASE.list,
  user: SLUG,
} as const satisfies ListRef;

const OWN_LIST_PATH = `/users/${SLUG}/lists/${OWN_LIST.slug}`;

const OWN_LIST_ITEMS_URL =
  `http://localhost${OWN_LIST_PATH}/items/:type/:sort_by/:sort_how`;

// Another user owns it, so its cover tells the owner from the signed-in user.
const FOREIGN_SUMMARY: MediaListSummary = {
  ...FOREIGN_LIST_CASE.summaryRead.mapped,
  user: OTHER_USER_PROFILE,
};

const CASES = [
  {
    ...FOREIGN_LIST_CASE,
    summary: FOREIGN_SUMMARY,
    sort: { trigger: 'Sort: Release Date', segment: 'released/desc' },
    ranks: [],
  },
  {
    name: 'an own List',
    list: OWN_LIST,
    summary: FOREIGN_LIST_CASE.summaryRead.mapped,
    pagePath: OWN_LIST_PATH,
    itemsRead: { url: OWN_LIST_ITEMS_URL, path: `${OWN_LIST_PATH}/items` },
    sort: { trigger: 'Sort: Release Date', segment: 'released/desc' },
    ranks: [],
  },
  {
    ...OFFICIAL_LIST_CASE,
    summary: OFFICIAL_LIST_CASE.summaryRead.mapped,
    sort: { trigger: 'Sort: Rank', segment: 'rank/asc' },
    ranks: ['1', '2', '3'],
  },
] as const;

const [FOREIGN, OWN, OFFICIAL] = CASES;

type RenderPageParams = {
  list: ListRef;
  summary: MediaListSummary;
  pagePath: string;
};

async function renderPage({ list, summary, pagePath }: RenderPageParams) {
  openAt(pagePath);
  const { container, userLoaded } = renderComponent(ListDetailPage, {
    props: { list, summary },
  });
  await userLoaded;

  return container;
}

const coverOf = (container: HTMLElement) =>
  assertDefined(container.querySelector<HTMLElement>('.trakt-user-cover'));

describe('section: ListDetailPage', () => {
  beforeEach(() => {
    stubClientRects();
    servePaged({ url: OWN_LIST_ITEMS_URL, body: ForeignListItemsResponseMock });
  });

  describe.each(CASES)('$name', (each) => {
    it("should title the page with the List's name, linked to the List, over its description", async () => {
      await renderPage(each);

      const { name, description } = each.summary;
      const link = screen.getByRole('link', { name });
      expect(link).toHaveAttribute('href', each.pagePath);
      expect(document.title).toBe(`${name} · Trakt Classic`);
      expect(follows(link, screen.getByText(description))).toBe(true);
    });

    it('should keep its title bar its one section heading, with no level skipped', async () => {
      const container = await renderPage(each);
      await waitFor(() =>
        expect(posterGridCells(container)).not.toHaveLength(0)
      );

      expectOneSection(each.summary.name);
    });

    it('should read the List at its own sort, which dots no control', async () => {
      const requests = await captureRequests(async () => {
        const container = await renderPage(each);
        await waitFor(() =>
          expect(posterGridCells(container).length).toBeGreaterThan(0)
        );
      }, { pathIncludes: '/items/' });

      expect(requests).toContain(
        `GET ${each.itemsRead.path}/all/${each.sort.segment}`,
      );
      expect([isTriggerChanged(each.sort.trigger), isGearDotted()])
        .toEqual([false, false]);
    });

    it('should badge the cards with their ranks only as the List says, with no favourite quick-icon', async () => {
      const container = await renderPage(each);

      await waitFor(() =>
        expect(posterGridCells(container).length).toBeGreaterThan(0)
      );
      expect(rankBadges(container)).toEqual(each.ranks);
      expect(container.querySelector('[data-action="favorite"]')).toBeNull();
    });
  });

  it("should hand the toolbar the List's watched share", async () => {
    servePaged({
      url: FOREIGN.itemsRead.url,
      body: PartlyWatchedWatchlistResponseMock,
      itemCount: 3,
    });
    await renderPage(FOREIGN);

    await waitFor(() =>
      expect(countStat('Watched')).toHaveTextContent(
        /^66% Watched 2 \/ 3 items$/,
      )
    );
  });

  describe('under a Hide', () => {
    const renderHide = async () => {
      serveTwoPages({
        url: FOREIGN.itemsRead.url,
        first: PartlyWatchedWatchlistResponseMock.slice(0, 2),
        second: PartlyWatchedWatchlistResponseMock.slice(2),
      });
      const container = await renderPage({
        ...FOREIGN,
        pagePath: `${FOREIGN.pagePath}?display=movie&hide=watched`,
      });
      await waitFor(() =>
        expect(posterCardNames(container)).toEqual(['Se7en'])
      );
    };

    it('should tell of what the Hide leaves of the List in the toolbar, and page it', async () => {
      await renderHide();

      await waitFor(() =>
        expect(countStat('Item')).toHaveTextContent(/^1 Item$/)
      );
      // 127 for Se7en.
      expect(countStat('Runtime')).toHaveTextContent(/^2h 7m Runtime$/);
      expect(pagers()).toEqual([]);
    });

    it('should count the watched share of what the Hide leaves', async () => {
      await renderHide();

      await waitFor(() =>
        expect(countStat('Watched')).toHaveTextContent(
          /^0% Watched 0 \/ 1 items$/,
        )
      );
    });
  });

  it.each([
    { filter: 'a term no title holds', search: '?terms=lamb' },
    {
      filter: 'a term whose matches a Hide drops',
      search: '?terms=heretic&hide=watched',
    },
    { filter: 'a Hide', search: '?hide=watched' },
  ])(
    'should give the filtered copy and show every figure at zero when $filter leaves nothing',
    async ({ search }) => {
      servePaged({
        url: FOREIGN.itemsRead.url,
        body: [movieListItem(HERETIC.id)],
      });
      const container = await renderPage({
        ...FOREIGN,
        pagePath: `${FOREIGN.pagePath}${search}`,
      });

      await expectNothingMatches(container, ['892 Likes', '2 Comments']);
    },
  );

  it("should show the List's runtime from its summary's latest read, not the one it was handed", async () => {
    servePaged({
      url: FOREIGN.summaryRead.url,
      body: { ...FOREIGN.summaryRead.response, total_runtime: 125 },
    });
    await renderPage({
      ...FOREIGN,
      summary: { ...FOREIGN.summary, totalRuntime: 90 },
    });

    await waitFor(() =>
      expect(countStat('Runtime')).toHaveTextContent(/^2h 5m Runtime$/)
    );
  });

  it("should hand the toolbar the List's likes and comments", async () => {
    servePaged({
      url: FOREIGN.itemsRead.url,
      body: PartlyWatchedWatchlistResponseMock,
      itemCount: 3,
    });
    await renderPage(FOREIGN);

    await waitFor(() =>
      expect(countStat('Likes')).toHaveTextContent(/^892 Likes$/)
    );
    expect(countStat('Comments')).toHaveTextContent(/^2 Comments$/);
  });

  it('should show the empty text for an empty List', async () => {
    servePaged({ url: FOREIGN.itemsRead.url, body: [] });
    await renderPage(FOREIGN);

    expect(await screen.findByText('This list is empty.')).toBeVisible();
  });

  it("should read another List at that List's own sort", async () => {
    const requests = await captureRequests(async () => {
      openAt(FOREIGN.pagePath);
      const { container, userLoaded, rerender } = renderComponent(
        ListDetailPage,
        { props: { list: FOREIGN.list, summary: FOREIGN.summary } },
      );
      await userLoaded;
      await waitFor(() =>
        expect(posterGridCells(container).length).toBeGreaterThan(0)
      );

      openAt(OFFICIAL.pagePath);
      await rerender({ list: OFFICIAL.list, summary: OFFICIAL.summary });
      await waitFor(() =>
        expect(isTriggerChanged(OFFICIAL.sort.trigger)).toBe(false)
      );
    }, { pathIncludes: '/items/' });

    expect(requests).toContain(
      `GET ${OFFICIAL.itemsRead.path}/all/${OFFICIAL.sort.segment}`,
    );
  });

  it('should read a List at its own key the menu lacks, under List order, which dots no control', async () => {
    const { by, how } = OFF_MENU_LIST_SORT;
    const summary = { ...FOREIGN.summary, sortBy: by, sortHow: how };

    const requests = await captureRequests(async () => {
      const container = await renderPage({ ...FOREIGN, summary });
      await waitFor(() =>
        expect(posterGridCells(container).length).toBeGreaterThan(0)
      );
    }, { pathIncludes: '/items/' });

    expect(requests).toContain(
      `GET ${FOREIGN.itemsRead.path}/all/imdb_rating/desc`,
    );
    expect([isTriggerChanged('Sort: List order'), isGearDotted()])
      .toEqual([false, false]);
  });

  describe('eye', () => {
    // Held by none of the user's stores.
    const UNKNOWN_ID = 999_999;

    // A rated card of each kind, and undated ones.
    const ROWS = [
      movieListItem(HERETIC.id),
      showListItem(SILO.id),
      showListItem(UNKNOWN_ID, { title: 'Undated show', first_aired: null }),
      {
        ...showListItem(SILO.id),
        type: 'season',
        season: SeasonSiloResponseMock,
      },
      {
        ...showListItem(SILO.id),
        type: 'season',
        season: ShowSiloSeasonFourResponseMock,
      },
      {
        ...showListItem(SILO.id),
        type: 'episode',
        episode: EpisodeSiloResponseMock,
      },
      {
        ...showListItem(SILO.id),
        type: 'episode',
        episode: {
          ...EpisodeSiloResponseMock,
          ids: { trakt: UNKNOWN_ID },
          title: 'Undated',
          first_aired: null,
        },
      },
    ].map((row, id) => ({ ...row, id }));

    const renderRows = (search: string) => {
      servePaged({ url: FOREIGN.itemsRead.url, body: ROWS });

      return renderPage({
        ...FOREIGN,
        pagePath: `${FOREIGN.pagePath}${search}`,
      });
    };

    it('should fade the rated cards of every kind', async () => {
      const container = await renderRows('?fade=rated');

      await waitFor(() =>
        expect(posterCards(container)).toEqual([
          { name: 'Heretic', isFaded: true },
          { name: 'Silo', isFaded: true },
          { name: 'Undated show', isFaded: false },
          { name: 'Silo Season 1', isFaded: true },
          { name: 'Silo Season 4', isFaded: false },
          { name: 'Silo 1x01 Freedom Day', isFaded: true },
          { name: 'Silo 1x01 Undated', isFaded: false },
        ])
      );
    });

    it('should hide the rated cards of every kind', async () => {
      const container = await renderRows('?hide=rated');

      await waitFor(() =>
        expect(posterCards(container)).toEqual([
          { name: 'Undated show', isFaded: false },
          { name: 'Silo Season 4', isFaded: false },
          { name: 'Silo 1x01 Undated', isFaded: false },
        ])
      );
    });

    it('should hide a card that a faded state matches too, and ignore an unknown one', async () => {
      const container = await renderRows(
        '?fade=watched,noreleasedate&hide=rated,other',
      );

      await waitFor(() =>
        expect(posterCards(container)).toEqual([
          { name: 'Undated show', isFaded: true },
          { name: 'Silo Season 4', isFaded: true },
          { name: 'Silo 1x01 Undated', isFaded: true },
        ])
      );
    });
  });

  describe('cover', () => {
    it("should draw the signed-in user's own cover, under the Lists tab, for an own List", async () => {
      const container = await renderPage(OWN);

      const cover = coverOf(container);
      expect(cover).toHaveClass('has-tabs');
      expect(within(cover).getByRole('link', { current: 'page' }))
        .toHaveTextContent('Lists');
    });

    it("should draw the owner's tab-less cover for a foreign List", async () => {
      const container = await renderPage(FOREIGN);

      const cover = coverOf(container);
      expect(cover).not.toHaveClass('has-tabs');
      expect(within(cover).getByRole('heading', { level: 1 }))
        .toHaveTextContent(/^Kim Kitsuragi$/);
      expect(cover.querySelector(`img[src="${OTHER_USER_PROFILE.avatar.url}"]`))
        .not.toBeNull();
    });

    it("should draw Trakt over Official List, with Trakt's mark through the image proxy, for an official List", async () => {
      const container = await renderPage(OFFICIAL);

      const cover = coverOf(container);
      const heading = within(cover).getByRole('heading', { level: 1 });
      expect(cover).not.toHaveClass('has-tabs');
      expect(heading).toHaveTextContent(/^Trakt$/);
      expect(follows(heading, within(cover).getByText('Official List')))
        .toBe(true);
      expect(cover.querySelector(`img[src="/img/${BRAND_MARK_PATH}"]`))
        .not.toBeNull();
    });
  });
});
