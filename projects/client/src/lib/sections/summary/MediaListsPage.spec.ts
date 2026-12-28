import { ExtendedUserSettingsResponseMock } from '$mocks/data/users/response/ExtendedUserSettingsResponseMock.ts';
import { controlViewport } from '$test/beds/viewport/controlViewport.ts';
import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { captionTag } from '$test/beds/badges/captionTag.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { pagedResponse } from '$test/beds/request/pagedResponse.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import { startNavigation } from '$test/beds/url/startNavigation.ts';
import { userEvent } from '@testing-library/user-event';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import type { TitleListsType } from '$lib/requests/models/TitleListsType.ts';
import { HERETIC_ALL_LISTS_URL } from '$mocks/data/movies/HERETIC_ALL_LISTS_URL.ts';
import { HERETIC_LIKES_LISTS_URL } from '$mocks/data/movies/HERETIC_LIKES_LISTS_URL.ts';
import { HERETIC_PERSONAL_LISTS_URL } from '$mocks/data/movies/HERETIC_PERSONAL_LISTS_URL.ts';
import { HereticListsMappedMock } from '$mocks/data/summary/movies/heretic/mapped/HereticListsMappedMock.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { HereticListsResponseMock } from '$mocks/data/summary/movies/heretic/response/HereticListsResponseMock.ts';
import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';
import { LIST_RESPONSE } from '$mocks/data/users/LIST_RESPONSE.ts';
import { LISTS_EXACT_URL } from '$mocks/data/users/LISTS_EXACT_URL.ts';
import { SECOND_LIST_RESPONSE } from '$mocks/data/users/SECOND_LIST_RESPONSE.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { hideByStyle } from '$test/beds/css/hideByStyle.ts';
import { listRowNamed } from '$test/beds/lists/listRowNamed.ts';
import { listRowNames } from '$test/beds/lists/listRowNames.ts';
import { movieListsPath } from '$test/beds/lists/movieListsPath.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { readCheckedMenuRow } from '$test/beds/menus/readCheckedMenuRow.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { expectEscapeClosesPanel } from '$test/beds/subnav/expectEscapeClosesPanel.ts';
import { isTriggerChanged } from '$test/beds/subnav/isTriggerChanged.ts';
import { toolbarSpinnerOf } from '$test/beds/subnav/toolbarSpinnerOf.ts';
import { landNavigations } from '$test/beds/url/landNavigations.ts';
import { lastPush } from '$test/beds/url/lastPush.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { pagers } from '$test/beds/pagination/pagers.ts';
import { HERETIC_ADDRESS } from '$mocks/data/movies/HERETIC_ADDRESS.ts';
import { HERETIC_OFFICIAL_LISTS_URL } from '$mocks/data/movies/HERETIC_OFFICIAL_LISTS_URL.ts';
import { MATRIX_ADDRESS } from '$mocks/data/movies/MATRIX_ADDRESS.ts';
import { OFFICIAL_LIST_PAGE_PATH } from '$mocks/data/lists/OFFICIAL_LIST_PAGE_PATH.ts';
import { SILO_ADDRESS } from '$mocks/data/shows/SILO_ADDRESS.ts';
import { SILO_EPISODE_ADDRESS } from '$mocks/data/shows/SILO_EPISODE_ADDRESS.ts';
import { SILO_EPISODE_OFFICIAL_LISTS_URL } from '$mocks/data/shows/SILO_EPISODE_OFFICIAL_LISTS_URL.ts';
import { SILO_EPISODE_SUMMARY_URL } from '$mocks/data/shows/SILO_EPISODE_SUMMARY_URL.ts';
import { SILO_OFFICIAL_LISTS_URL } from '$mocks/data/shows/SILO_OFFICIAL_LISTS_URL.ts';
import { SILO_SEASON_ADDRESS } from '$mocks/data/shows/SILO_SEASON_ADDRESS.ts';
import { SILO_SEASON_OFFICIAL_LISTS_URL } from '$mocks/data/shows/SILO_SEASON_OFFICIAL_LISTS_URL.ts';
import { EpisodeSiloResponseMock } from '$mocks/data/summary/episodes/silo/response/EpisodeSiloResponseMock.ts';
import { HereticCollectionListsResponseMock } from '$mocks/data/summary/movies/heretic/response/HereticCollectionListsResponseMock.ts';
import { server } from '$mocks/server.ts';
import { toRequestLabel } from '$mocks/toRequestLabel.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { hrefsOf } from '$test/beds/dom/hrefsOf.ts';
import { skippedHeadings } from '$test/beds/dom/skippedHeadings.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { useWaitForUnobserved } from '$test/beds/query/useWaitForUnobserved.ts';
import { expectTagAfterBreadcrumb } from '$test/beds/summary/expectTagAfterBreadcrumb.ts';
import { findBreadcrumb } from '$test/beds/summary/findBreadcrumb.ts';
import { serveCreditScenes } from '$test/beds/summary/serveCreditScenes.ts';
import { serveMatrix } from '$test/beds/summary/serveMatrix.ts';
import { http, HttpResponse } from 'msw';
import { screen, waitFor, within } from '@testing-library/svelte';
import { flushSync } from 'svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import MediaListsPage from './MediaListsPage.svelte';

const SLUG = MovieHereticMappedMock.slug;

// Nothing is in view, so only the page itself marks a sidebar entry current.
controlViewport();

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  mobile: WELL_KNOWN_MEDIA_QUERY.mobile,
});

type PageProps = { address: TitleAddress; type: TitleListsType };

const pageProps = (
  type: TitleListsType = 'personal',
  address: TitleAddress = HERETIC_ADDRESS,
): PageProps => ({ address, type });

// Resolves once the title's summary is in, as the route renders the page.
async function renderPage(
  type: TitleListsType = 'personal',
  address?: TitleAddress,
) {
  const page = renderComponent(MediaListsPage, {
    props: pageProps(type, address),
    factory: () => ({
      waitForUnobserved: useWaitForUnobserved(),
      waitForLateRequests: useWaitForLateRequests(),
    }),
  });
  await findBreadcrumb();

  return { ...page, ...await page.hooks };
}

type Rendered = Awaited<ReturnType<typeof renderPage>>;

const FIRST_LIST = assertDefined(HereticListsMappedMock.at(0)).name;

const MATRIX_TITLE = MovieMatrixMappedMock.title;

const MATRIX_PERSONAL_LISTS_URL = HERETIC_PERSONAL_LISTS_URL.replace(
  SLUG,
  MATRIX_ADDRESS.slug,
);

const MATRIX_ALL_LISTS_URL = HERETIC_ALL_LISTS_URL.replace(
  SLUG,
  MATRIX_ADDRESS.slug,
);

beforeEach(() => {
  stubClientRects();
  setLayout('desktop');
  openAt(movieListsPath('personal'));
  serveMatrix();
});

describe('section: MediaListsPage', () => {
  it("should title the document with the title's name", async () => {
    await renderPage();

    await waitFor(() =>
      expect(document.title).toBe('Lists: Heretic (2024) · Trakt Classic')
    );
  });

  it('should name its section Lists, with no heading level skipped down to the rows', async () => {
    await renderPage();
    await screen.findByRole('heading', { level: 3, name: FIRST_LIST });

    expect(skippedHeadings()).toEqual([]);
    expect(screen.getByRole('heading', { level: 2 }))
      .toHaveAccessibleName('Lists');
  });

  it('should draw the hero with no ratings bar', async () => {
    const { container } = await renderPage();

    expect(container.querySelector('.trakt-summary-hero'))
      .not.toHaveClass('has-ratings');
    expect(container.querySelector('.hero-ratings')).toBeNull();
  });

  it("should show the type's lists, read 30 a page by the chosen sort", async () => {
    openAt(`${movieListsPath('personal')}?sort=likes`);
    const searches = recordSearches(
      HERETIC_LIKES_LISTS_URL,
      HereticListsResponseMock,
    );
    await renderPage();

    expect(await screen.findByRole('heading', { name: FIRST_LIST }))
      .toBeInTheDocument();
    expect(searches.at(0)?.get('limit')).toBe('30');
  });

  it("should show each title's own lists when the title changes under the page", async () => {
    servePaged({
      url: MATRIX_PERSONAL_LISTS_URL,
      body: [SECOND_LIST_RESPONSE],
    });
    const { rerender } = await renderPage();
    await screen.findByRole('heading', { name: FIRST_LIST });

    await rerender(pageProps('personal', MATRIX_ADDRESS));

    expect(
      await screen.findByRole('heading', { name: SECOND_LIST_RESPONSE.name }),
    ).toBeInTheDocument();
    expect(listRowNames()).toEqual([SECOND_LIST_RESPONSE.name]);
    expect(screen.getByRole('heading', { level: 1 }))
      .toHaveTextContent(MovieMatrixMappedMock.title);

    await rerender(pageProps());

    expect(await screen.findByRole('heading', { name: FIRST_LIST }))
      .toBeInTheDocument();
    expect(listRowNames()).toEqual([FIRST_LIST]);
    expect(screen.getByRole('heading', { level: 1 }))
      .toHaveTextContent(MovieHereticMappedMock.title);
  });

  it('should close the phone panel on an Escape from a row', async () => {
    await renderPage();

    await expectEscapeClosesPanel(
      await screen.findByRole('link', { name: FIRST_LIST }),
    );
  });

  it('should show the error box when the read fails, and the lists once retried', async () => {
    failOnce(HERETIC_PERSONAL_LISTS_URL);
    await renderPage();

    await userEvent.click(await screen.findByRole('button', { name: 'Retry' }));

    expect(await screen.findByRole('heading', { name: FIRST_LIST }))
      .toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
  });

  describe('while a read loads', () => {
    const LATER_LIST = [SECOND_LIST_RESPONSE.name];

    function expectBareMatrix() {
      expect(screen.getByRole('heading', { level: 1 }))
        .toHaveTextContent(MATRIX_TITLE);
      expect(listRowNames()).toEqual([]);
      expect(screen.getByRole('link', { name: 'Lists' })).toBeInTheDocument();
      expect(pagers()).toEqual([]);
    }

    async function renderFirstPage(): Promise<Rendered> {
      followNavigations(resolve(movieListsPath('personal')));
      servePaged({
        url: HERETIC_PERSONAL_LISTS_URL,
        body: HereticListsResponseMock,
        pageCount: 3,
        itemCount: 912,
      });
      const rendered = await renderPage();
      await screen.findByRole('link', { name: '912 Lists' });

      return rendered;
    }

    it('should spin in the toolbar until the first read lands', async () => {
      const { release } = holdRequest({
        method: 'get',
        url: HERETIC_PERSONAL_LISTS_URL,
      });
      const { container } = await renderPage();

      expect(toolbarSpinnerOf(container)).not.toBeNull();

      release();
      await screen.findByRole('heading', { name: FIRST_LIST });

      expect(toolbarSpinnerOf(container)).toBeNull();
    });

    it.each<{
      change: string;
      url: string;
      move: (rendered: Rendered) => Promise<void>;
      lands: { rows: ReadonlyArray<string>; entry: string; pagers: number };
    }>([
      {
        change: 'page',
        url: HERETIC_PERSONAL_LISTS_URL,
        move: () => goto(resolve(`${movieListsPath('personal')}?page=2`)),
        lands: { rows: LATER_LIST, entry: '40 Lists', pagers: 2 },
      },
      {
        change: 'sort',
        url: HERETIC_LIKES_LISTS_URL,
        move: () => goto(resolve(`${movieListsPath('personal')}?sort=likes`)),
        lands: { rows: LATER_LIST, entry: '40 Lists', pagers: 2 },
      },
      {
        change: 'type',
        url: HERETIC_ALL_LISTS_URL,
        move: ({ rerender }) => rerender(pageProps('all')),
        lands: { rows: LATER_LIST, entry: '40 Lists', pagers: 2 },
      },
      {
        change: 'type to Mine',
        url: LISTS_EXACT_URL,
        move: ({ rerender }) => rerender(pageProps('me')),
        lands: { rows: [], entry: '0 Lists', pagers: 0 },
      },
    ])(
      'should keep the rows, the count and both pagers across a change of $change, busy, the toolbar spinning',
      async ({ url, move, lands }) => {
        const rendered = await renderFirstPage();
        const { requested, release } = holdRequest({
          method: 'get',
          url,
          answer: () =>
            pagedResponse({
              body: [SECOND_LIST_RESPONSE],
              pageCount: 2,
              itemCount: 40,
            }),
        });

        await move(rendered);
        await requested;

        expect(listRowNames()).toEqual([FIRST_LIST]);
        expect(screen.getByRole('link', { name: '912 Lists' }))
          .toBeInTheDocument();
        expect(pagers()).toHaveLength(2);
        expect(toolbarSpinnerOf(rendered.container)).not.toBeNull();
        expect(
          listRowNamed(FIRST_LIST).closest('[aria-busy="true"]'),
        ).not.toBeNull();

        release();
        await screen.findByRole('link', { name: lands.entry });

        expect(listRowNames()).toEqual(lands.rows);
        expect(pagers()).toHaveLength(lands.pagers);
        expect(toolbarSpinnerOf(rendered.container)).toBeNull();
        expect(rendered.container.querySelector('[aria-busy="true"]'))
          .toBeNull();
      },
    );

    it("should not show the title before's rows or count once the title changes", async () => {
      const rendered = await renderFirstPage();
      const { requested } = holdRequest({
        method: 'get',
        url: MATRIX_PERSONAL_LISTS_URL,
      });

      await rendered.rerender(pageProps('personal', MATRIX_ADDRESS));
      await requested;

      expectBareMatrix();
    });

    // Its summary is in, so nothing but the title parts its page from the one before.
    it('should drop the rows, the head and the count together for a title read before', async () => {
      const rendered = await renderFirstPage();
      await rendered.rerender(pageProps('personal', MATRIX_ADDRESS));
      await screen.findByRole('heading', {
        level: 1,
        name: new RegExp(MATRIX_TITLE),
      });
      await rendered.rerender(pageProps());
      await screen.findByRole('link', { name: '912 Lists' });
      expect(listRowNames()).toEqual([FIRST_LIST]);
      const { requested } = holdRequest({
        method: 'get',
        url: MATRIX_ALL_LISTS_URL,
      });

      await rendered.rerender(pageProps('all', MATRIX_ADDRESS));
      await requested;

      expectBareMatrix();
    });
  });

  describe('the sidebar', () => {
    it("should link only the type's page, current, with its count", async () => {
      servePaged({
        url: HERETIC_PERSONAL_LISTS_URL,
        body: HereticListsResponseMock,
        itemCount: 912,
      });
      await renderPage();

      const entry = await screen.findByRole('link', { name: '912 Lists' });
      expect(entry).toHaveAttribute('href', movieListsPath('personal'));
      expect(entry).toHaveAttribute('aria-current', 'true');
    });

    it('should read Lists alone while the count is unknown', async () => {
      await renderPage();

      await screen.findByRole('heading', { name: FIRST_LIST });

      expect(screen.getByRole('link', { name: 'Lists' }))
        .toHaveAttribute('href', movieListsPath('personal'));
    });
  });

  describe('the Type menu', () => {
    it('should offer All, Official, Personal and Mine, unlit on Personal', async () => {
      await renderPage();

      expect(isTriggerChanged('Type: Personal')).toBe(false);

      await openMenuByClick('Type: Personal', 'Type');

      expect(readMenuRows('menuitemradio')).toEqual([
        'All Types',
        'Official',
        'Personal',
        'Mine',
      ]);
      expect(readCheckedMenuRow()).toBe('Personal');
    });

    it('should light off Personal', async () => {
      openAt(movieListsPath('official'));
      await renderPage('official');

      expect(isTriggerChanged('Type: Official')).toBe(true);
    });

    it("should push the picked type's page, keeping the sort and dropping the page", async () => {
      openAt(`${movieListsPath('personal')}?sort=likes&page=2`);
      await renderPage();

      await openMenuByClick('Type: Personal', 'Type');
      await pickMenuRadio('All Types');

      expect(lastPush()).toBe(`${movieListsPath('all')}?sort=likes`);
    });

    it("should push the new title's page when a navigation to another title lands before the pick", async () => {
      const { rerender } = await renderPage();
      const { land } = startNavigation();

      await openMenuByClick('Type: Personal', 'Type');
      await pickMenuRadio('Official');
      openAt(movieListsPath('personal', MovieMatrixMappedMock.slug));
      await rerender(pageProps('personal', MATRIX_ADDRESS));
      land();

      await waitFor(() => expect(goto).toHaveBeenCalledOnce());
      expect(lastPush()).toBe(
        movieListsPath('official', MovieMatrixMappedMock.slug),
      );
    });
  });

  describe('focus after a Type pick', () => {
    // As the route does: the URL moves, then the page takes the landed type.
    const landOn = (
      type: TitleListsType,
      { rerender }: Rendered,
    ) =>
      landNavigations({
        onLanded: () => {
          openAt(movieListsPath(type));
          void rerender(pageProps(type));
          flushSync();
        },
      });

    it.each(
      [
        { from: 'personal', to: 'me', trigger: 'Personal', row: 'Mine' },
        { from: 'me', to: 'all', trigger: 'Mine', row: 'All Types' },
      ] as const,
    )(
      'should focus the Type menu once $row is picked from $trigger, the gear hidden',
      async ({ from, to, trigger, row }) => {
        hideByStyle('.trakt-options-gear');
        openAt(movieListsPath(from));
        landOn(to, await renderPage(from));

        await openMenuByClick(`Type: ${trigger}`, 'Type');
        await pickMenuRadio(row);

        await waitFor(() =>
          expect(screen.getByRole('button', { name: `Type: ${row}` }))
            .toHaveFocus()
        );
      },
    );
  });

  describe('the Sort menu', () => {
    it('should offer the six sorts, unlit on Popularity', async () => {
      await renderPage();

      expect(isTriggerChanged('Sort: Popularity')).toBe(false);

      await openMenuByClick('Sort: Popularity', 'Sort by');

      expect(readMenuRows('menuitemradio')).toEqual([
        'Popularity',
        'Reactions',
        'Comments',
        'Items',
        'Added Date',
        'Updated Date',
      ]);
    });

    it('should replace the sort in the URL, dropping the page, and light off Popularity', async () => {
      openAt(`${movieListsPath('personal')}?page=2`);
      await renderPage();

      await openMenuByClick('Sort: Popularity', 'Sort by');
      await pickMenuRadio('Reactions');

      expect(lastReplace()).toBe(`${movieListsPath('personal')}?sort=likes`);
    });

    it('should keep the rows, and the focus on the Sort menu, once a sort is picked', async () => {
      followNavigations(resolve(movieListsPath('personal')));
      await renderPage();
      await screen.findByRole('heading', { name: FIRST_LIST });
      const { requested } = holdRequest({
        method: 'get',
        url: HERETIC_LIKES_LISTS_URL,
      });

      await openMenuByClick('Sort: Popularity', 'Sort by');
      await pickMenuRadio('Reactions');
      await requested;

      expect(screen.getByRole('button', { name: 'Sort: Reactions' }))
        .toHaveFocus();
      expect(listRowNames()).toEqual([FIRST_LIST]);
    });

    it('should light the trigger off Popularity', async () => {
      openAt(`${movieListsPath('personal')}?sort=likes`);
      await renderPage();

      expect(isTriggerChanged('Sort: Reactions')).toBe(true);
    });
  });

  describe('the alignment of its menus', () => {
    it.each(
      [
        {
          layout: 'desktop',
          trigger: 'Type: Personal',
          menu: 'Type',
          align: 'start',
        },
        {
          layout: 'desktop',
          trigger: 'Sort: Popularity',
          menu: 'Sort by',
          align: 'end',
        },
        {
          layout: 'mobile',
          trigger: 'Type: Personal',
          menu: 'Type',
          align: 'start',
        },
        {
          layout: 'mobile',
          trigger: 'Sort: Popularity',
          menu: 'Sort by',
          align: 'start',
        },
      ] as const,
    )(
      'should open $menu to the $align of its trigger at $layout',
      async ({ layout, trigger, menu, align }) => {
        setLayout(layout);
        await renderPage();

        expect(await openMenuByClick(trigger, menu))
          .toHaveAttribute('data-align', align);
      },
    );
  });

  describe('the pager', () => {
    it('should number the pages above and under the rows past one page', async () => {
      servePaged({
        url: HERETIC_PERSONAL_LISTS_URL,
        body: HereticListsResponseMock,
        pageCount: 3,
      });
      await renderPage();

      await screen.findByRole('heading', { name: FIRST_LIST });

      for (const name of ['Pagination, top', 'Pagination, bottom']) {
        const nav = screen.getByRole('navigation', { name });
        expect(within(nav).getByRole('link', { name: '2' }))
          .toHaveAttribute('href', `${movieListsPath('personal')}?page=2`);
      }
    });

    it('should show no pager on one page', async () => {
      await renderPage();

      await screen.findByRole('heading', { name: FIRST_LIST });

      expect(screen.queryByRole('navigation', { name: 'Pagination, top' }))
        .toBeNull();
    });
  });

  describe('Mine', () => {
    // The default ids mock lists the Matrix in every List.
    it("should show the viewer's Lists that hold the title, with no pager", async () => {
      openAt(movieListsPath('me'));
      const { container } = await renderPage('me', MATRIX_ADDRESS);

      expect(await screen.findByRole('heading', { name: LIST_RESPONSE.name }))
        .toBeInTheDocument();
      expect(listRowNames()).toEqual([LIST_RESPONSE.name]);
      expect(container.querySelector('.trakt-pagination')).toBeNull();
      expect(screen.getByRole('link', { name: '1 List' }))
        .toHaveAttribute(
          'href',
          movieListsPath('me', MovieMatrixMappedMock.slug),
        );
    });

    it("should tag the viewer's Lists Me", async () => {
      openAt(movieListsPath('me'));
      servePaged({
        url: LISTS_EXACT_URL,
        body: [{
          ...LIST_RESPONSE,
          user: ExtendedUserSettingsResponseMock.user,
        }],
      });
      await renderPage('me', MATRIX_ADDRESS);
      await screen.findByRole('heading', { name: LIST_RESPONSE.name });

      expect(captionTag('Me')).toHaveAttribute('data-color', 'me');
    });

    it("should sort the viewer's Lists by the chosen sort, over the viewer's order", async () => {
      openAt(`${movieListsPath('me')}?sort=likes`);
      servePaged({
        url: LISTS_EXACT_URL,
        body: [LIST_RESPONSE, SECOND_LIST_RESPONSE],
      });
      await renderPage('me', MATRIX_ADDRESS);

      await screen.findByRole('heading', { name: LIST_RESPONSE.name });

      expect(listRowNames()).toEqual([
        SECOND_LIST_RESPONSE.name,
        LIST_RESPONSE.name,
      ]);
    });

    it("should read no page of the type's lists", async () => {
      openAt(movieListsPath('me'));

      const requests = await captureRequests(async () => {
        const { waitForLateRequests } = await renderPage('me');
        await waitForLateRequests();
      }, { pathIncludes: `/movies/${SLUG}/lists` });

      // The movie's official lists give its collection crumb alone.
      expect(requests).toEqual([
        toRequestLabel('GET', HERETIC_OFFICIAL_LISTS_URL),
      ]);
    });
  });

  describe('empty', () => {
    it('should say the title is on no lists and link every type', async () => {
      servePaged({ url: HERETIC_PERSONAL_LISTS_URL, body: [] });
      await renderPage();

      expect(await screen.findByText(/Not on any lists yet\./))
        .toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'See all lists' }))
        .toHaveAttribute('href', movieListsPath('all'));
    });

    it('should link no other page on All', async () => {
      openAt(movieListsPath('all'));
      servePaged({
        url: HERETIC_ALL_LISTS_URL,
        body: [],
      });
      await renderPage('all');

      await screen.findByText(/Not on any lists yet\./);

      expect(screen.queryByRole('link', { name: 'See all lists' })).toBeNull();
    });

    it("should say the title is on none of the viewer's Lists", async () => {
      openAt(movieListsPath('me'));
      servePaged({ url: LISTS_EXACT_URL, body: [] });
      await renderPage('me');

      expect(await screen.findByText(/Not on any lists yet\./))
        .toBeInTheDocument();
    });
  });
});

describe.each<{
  kind: string;
  address: TitleAddress;
  // The title's own path.
  path: string;
  posterName: string;
  // The title's `lists/official/popular` request.
  officialListsUrl: string;
}>([
  {
    kind: 'movie',
    address: HERETIC_ADDRESS,
    path: '/movies/heretic-2024',
    posterName: '"Heretic" poster',
    officialListsUrl: HERETIC_OFFICIAL_LISTS_URL,
  },
  {
    kind: 'show',
    address: SILO_ADDRESS,
    path: '/shows/silo',
    posterName: '"Silo" poster',
    officialListsUrl: SILO_OFFICIAL_LISTS_URL,
  },
  {
    kind: 'season',
    address: SILO_SEASON_ADDRESS,
    path: '/shows/silo/seasons/1',
    posterName: '"Season 1 of Silo" poster',
    officialListsUrl: SILO_SEASON_OFFICIAL_LISTS_URL,
  },
  {
    kind: 'episode',
    address: SILO_EPISODE_ADDRESS,
    path: '/shows/silo/seasons/1/episodes/1',
    posterName: '"Freedom Day" poster',
    officialListsUrl: SILO_EPISODE_OFFICIAL_LISTS_URL,
  },
])(
  'section: MediaListsPage, a $kind',
  ({ address, path, posterName, officialListsUrl }) => {
    const renderTitle = (search = '') => {
      openAt(`${path}/lists/official${search}`);
      return renderPage('official', address);
    };

    it("should link the title and both posters, named for it, to the title's own page", async () => {
      await renderTitle();

      const heading = await screen.findByRole('heading', { level: 1 });

      expect(within(heading).getByRole('link')).toHaveAttribute('href', path);
      expect(hrefsOf(posterName)).toEqual([path, path]);
    });

    it('should mark Lists as the current page in the breadcrumb, as plain text on a filtered page too', async () => {
      await renderTitle();

      const breadcrumb = await findBreadcrumb();

      const current = within(breadcrumb).getByText('Lists');
      expect(current).toHaveAttribute('aria-current', 'page');
      expect(current.closest('a')).toBeNull();
    });

    it("should read the title's lists of the type, at the URL's sort and page", async () => {
      const searches = recordSearches(
        officialListsUrl.replace('/popular', '/likes'),
        [SECOND_LIST_RESPONSE],
      );
      await renderTitle('?sort=likes&page=2');

      await screen.findByRole('heading', { name: SECOND_LIST_RESPONSE.name });

      expect(listRowNames()).toEqual([SECOND_LIST_RESPONSE.name]);
      expect(searches.at(0)?.get('page')).toBe('2');
    });

    it("should link the title's lists page of the type shown and of every type", async () => {
      servePaged({ url: officialListsUrl, body: [], itemCount: 0 });
      await renderTitle();

      expect(await screen.findByRole('link', { name: '0 Lists' }))
        .toHaveAttribute('href', `${path}/lists/official`);
      expect(screen.getByRole('link', { name: 'See all lists' }))
        .toHaveAttribute('href', `${path}/lists/all`);
    });

    it('should read neither the stats nor the progress of the title', async () => {
      const requests = await captureRequests(async () => {
        const { waitForLateRequests } = await renderTitle();
        await waitForLateRequests();
      });

      expect(requests).not.toEqual([]);
      expect(requests.filter((request) => /stats|progress/.test(request)))
        .toEqual([]);
    });

    it('should let go of every read once it unmounts', async () => {
      const { waitForUnobserved, unmount } = await renderTitle();

      unmount();

      await expect(waitForUnobserved()).resolves.toBeUndefined();
    });
  },
);

describe('section: MediaListsPage, its head', () => {
  it('should lead the breadcrumb with Lists, then the collection', async () => {
    servePaged({
      url: HERETIC_OFFICIAL_LISTS_URL,
      body: HereticCollectionListsResponseMock,
    });
    await renderPage('official');

    const crumb = await findBreadcrumb();
    const collection = await within(crumb).findByRole('link', {
      name: 'Heretic Collection',
    });
    expect(crumb).toHaveTextContent(/^Lists\s?Heretic Collection$/);
    expect(collection).toHaveAttribute('href', OFFICIAL_LIST_PAGE_PATH);
  });

  it("should tag the movie's credit scenes after the breadcrumb, in its bar", async () => {
    serveCreditScenes();
    const { container } = await renderPage('personal');

    expect(container.querySelector('.hero-bar'))
      .toHaveTextContent(/^Lists\s?Post Credits ×2/);
  });

  it("should crumb the show's lists page alone", async () => {
    await renderPage('all', SILO_ADDRESS);

    const crumb = await findBreadcrumb();
    expect(crumb).toHaveTextContent(/^Lists$/);
    expect(within(crumb).queryByRole('link')).toBeNull();
  });

  it('should lead the breadcrumb with Lists, then the show', async () => {
    await renderPage('official', SILO_SEASON_ADDRESS);

    const crumb = await findBreadcrumb();
    expect(crumb).toHaveTextContent(/^Lists\s?Silo$/);
    expect(within(crumb).getByRole('link', { name: 'Silo' }))
      .toHaveAttribute('href', '/shows/silo');
  });

  it("should title the document with the season's own page title", async () => {
    await renderPage('personal', SILO_SEASON_ADDRESS);

    expect(document.title).toBe('Lists: Silo Season 1 · Trakt Classic');
  });

  it('should lead the breadcrumb with Lists, then the show and the season', async () => {
    await renderPage('me', SILO_EPISODE_ADDRESS);

    const crumb = await findBreadcrumb();
    expect(crumb).toHaveTextContent(/^Lists\s?Silo\s?\/\s?Season 1$/);
    expect(within(crumb).getByRole('link', { name: 'Silo' }))
      .toHaveAttribute('href', '/shows/silo');
    expect(within(crumb).getByRole('link', { name: 'Season 1' }))
      .toHaveAttribute('href', '/shows/silo/seasons/1');
  });

  it("should tag the episode's type after the breadcrumb, in its bar", async () => {
    await renderPage('personal', SILO_EPISODE_ADDRESS);

    expectTagAfterBreadcrumb(await findBreadcrumb(), 'Series Premiere');
  });

  it('should name the untitled episode by its number in the document title and on the poster', async () => {
    server.use(
      http.get(
        SILO_EPISODE_SUMMARY_URL,
        () => HttpResponse.json({ ...EpisodeSiloResponseMock, title: null }),
      ),
    );
    await renderPage('personal', SILO_EPISODE_ADDRESS);

    await waitFor(() =>
      expect(document.title).toBe('Lists: Silo 1x01 · Trakt Classic')
    );
    expect(hrefsOf('"1x01" poster'))
      .toContain('/shows/silo/seasons/1/episodes/1');
  });
});
