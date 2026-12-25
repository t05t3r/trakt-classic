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
import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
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
import { movieListsQueryOf } from '$test/beds/lists/movieListsQueryOf.ts';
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
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { flushSync } from 'svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import { toMovieHead } from './_internal/toMovieHead.ts';
import MediaListsPage from './MediaListsPage.svelte';
import type { MediaListsPageProps } from './MediaListsPageProps.ts';

const SLUG = MovieHereticMappedMock.slug;

// Nothing is in view, so only the page itself marks a sidebar entry current.
controlViewport();

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  mobile: WELL_KNOWN_MEDIA_QUERY.mobile,
});

function pageProps(
  type: TitleListsType = 'personal',
  movie: MovieEntry = MovieHereticMappedMock,
): MediaListsPageProps {
  return {
    head: toMovieHead({ movie }),
    type,
    listsQueryOf: (params) => movieListsQueryOf(params, movie.slug),
    urlOf: (next) => movieListsPath(next, movie.slug),
  };
}

function renderPage(type: TitleListsType = 'personal') {
  return renderComponent(MediaListsPage, { props: pageProps(type) });
}

const FIRST_LIST = assertDefined(HereticListsMappedMock.at(0)).name;

const MATRIX_PERSONAL_LISTS_URL = HERETIC_PERSONAL_LISTS_URL.replace(
  SLUG,
  MovieMatrixMappedMock.slug,
);

const pagers = () =>
  screen.queryAllByRole('navigation', { name: /^Pagination/ });

beforeEach(() => {
  stubClientRects();
  setLayout('desktop');
  openAt(movieListsPath('personal'));
});

describe('section: MediaListsPage', () => {
  it("should title the document with the title's name", async () => {
    renderPage();

    await waitFor(() =>
      expect(document.title).toBe('Lists: Heretic (2024) · Trakt Classic')
    );
  });

  it('should draw the hero with no ratings bar', () => {
    const { container } = renderPage();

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
    renderPage();

    expect(await screen.findByRole('heading', { name: FIRST_LIST }))
      .toBeInTheDocument();
    expect(searches.at(0)?.get('limit')).toBe('30');
  });

  it("should show each title's own lists when the title changes under the page", async () => {
    servePaged({
      url: MATRIX_PERSONAL_LISTS_URL,
      body: [SECOND_LIST_RESPONSE],
    });
    const { rerender } = renderPage();
    await screen.findByRole('heading', { name: FIRST_LIST });

    await rerender(pageProps('personal', MovieMatrixMappedMock));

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
    renderPage();

    await expectEscapeClosesPanel(
      await screen.findByRole('link', { name: FIRST_LIST }),
    );
  });

  it('should show the error box when the read fails, and the lists once retried', async () => {
    failOnce(HERETIC_PERSONAL_LISTS_URL);
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: 'Retry' }));

    expect(await screen.findByRole('heading', { name: FIRST_LIST }))
      .toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
  });

  describe('while a read loads', () => {
    type Rendered = ReturnType<typeof renderPage>;

    const LATER_LIST = [SECOND_LIST_RESPONSE.name];

    async function renderFirstPage(): Promise<Rendered> {
      followNavigations(resolve(movieListsPath('personal')));
      servePaged({
        url: HERETIC_PERSONAL_LISTS_URL,
        body: HereticListsResponseMock,
        pageCount: 3,
        itemCount: 912,
      });
      const rendered = renderPage();
      await screen.findByRole('link', { name: '912 Lists' });

      return rendered;
    }

    it('should spin in the toolbar until the first read lands', async () => {
      const { release } = holdRequest({
        method: 'get',
        url: HERETIC_PERSONAL_LISTS_URL,
      });
      const { container } = renderPage();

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

      await rendered.rerender(pageProps('personal', MovieMatrixMappedMock));
      await requested;

      expect(listRowNames()).toEqual([]);
      expect(screen.getByRole('link', { name: 'Lists' })).toBeInTheDocument();
      expect(pagers()).toEqual([]);
    });
  });

  describe('the sidebar', () => {
    it("should link only the type's page, current, with its count", async () => {
      servePaged({
        url: HERETIC_PERSONAL_LISTS_URL,
        body: HereticListsResponseMock,
        itemCount: 912,
      });
      renderPage();

      const entry = await screen.findByRole('link', { name: '912 Lists' });
      expect(entry).toHaveAttribute('href', movieListsPath('personal'));
      expect(entry).toHaveAttribute('aria-current', 'true');
    });

    it('should read Lists alone while the count is unknown', async () => {
      renderPage();

      await screen.findByRole('heading', { name: FIRST_LIST });

      expect(screen.getByRole('link', { name: 'Lists' }))
        .toHaveAttribute('href', movieListsPath('personal'));
    });
  });

  describe('the Type menu', () => {
    it('should offer All, Official, Personal and Mine, unlit on Personal', async () => {
      renderPage();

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

    it('should light off Personal', () => {
      openAt(movieListsPath('official'));
      renderPage('official');

      expect(isTriggerChanged('Type: Official')).toBe(true);
    });

    it("should push the picked type's page, keeping the sort and dropping the page", async () => {
      openAt(`${movieListsPath('personal')}?sort=likes&page=2`);
      renderPage();

      await openMenuByClick('Type: Personal', 'Type');
      await pickMenuRadio('All Types');

      expect(lastPush()).toBe(`${movieListsPath('all')}?sort=likes`);
    });

    it("should push the new title's page when a navigation to another title lands before the pick", async () => {
      const { rerender } = renderPage();
      const { land } = startNavigation();

      await openMenuByClick('Type: Personal', 'Type');
      await pickMenuRadio('Official');
      openAt(movieListsPath('personal', MovieMatrixMappedMock.slug));
      await rerender(pageProps('personal', MovieMatrixMappedMock));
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
      { rerender }: ReturnType<typeof renderPage>,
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
        landOn(to, renderPage(from));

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
      renderPage();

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
      renderPage();

      await openMenuByClick('Sort: Popularity', 'Sort by');
      await pickMenuRadio('Reactions');

      expect(lastReplace()).toBe(`${movieListsPath('personal')}?sort=likes`);
    });

    it('should light the trigger off Popularity', () => {
      openAt(`${movieListsPath('personal')}?sort=likes`);
      renderPage();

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
        renderPage();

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
      renderPage();

      await screen.findByRole('heading', { name: FIRST_LIST });

      for (const name of ['Pagination, top', 'Pagination, bottom']) {
        const nav = screen.getByRole('navigation', { name });
        expect(within(nav).getByRole('link', { name: '2' }))
          .toHaveAttribute('href', `${movieListsPath('personal')}?page=2`);
      }
    });

    it('should show no pager on one page', async () => {
      renderPage();

      await screen.findByRole('heading', { name: FIRST_LIST });

      expect(screen.queryByRole('navigation', { name: 'Pagination, top' }))
        .toBeNull();
    });
  });

  describe('Mine', () => {
    // The default ids mock lists the Matrix in every List.
    it("should show the viewer's Lists that hold the title, with no pager", async () => {
      openAt(movieListsPath('me'));
      const { container } = renderComponent(MediaListsPage, {
        props: pageProps('me', MovieMatrixMappedMock),
      });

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
      renderComponent(MediaListsPage, {
        props: pageProps('me', MovieMatrixMappedMock),
      });
      await screen.findByRole('heading', { name: LIST_RESPONSE.name });

      expect(captionTag('Me')).toHaveAttribute('data-color', 'me');
    });

    it("should sort the viewer's Lists by the chosen sort, over the viewer's order", async () => {
      openAt(`${movieListsPath('me')}?sort=likes`);
      servePaged({
        url: LISTS_EXACT_URL,
        body: [LIST_RESPONSE, SECOND_LIST_RESPONSE],
      });
      renderComponent(MediaListsPage, {
        props: pageProps('me', MovieMatrixMappedMock),
      });

      await screen.findByRole('heading', { name: LIST_RESPONSE.name });

      expect(listRowNames()).toEqual([
        SECOND_LIST_RESPONSE.name,
        LIST_RESPONSE.name,
      ]);
    });

    it("should read no page of the type's lists", async () => {
      openAt(movieListsPath('me'));

      const requests = await captureRequests(async () => {
        renderPage('me');
        await waitNegativeClaim();
      }, { pathIncludes: `/movies/${SLUG}/lists` });

      expect(requests).toEqual([]);
    });
  });

  describe('empty', () => {
    it('should say the title is on no lists and link every type', async () => {
      servePaged({ url: HERETIC_PERSONAL_LISTS_URL, body: [] });
      renderPage();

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
      renderPage('all');

      await screen.findByText(/Not on any lists yet\./);

      expect(screen.queryByRole('link', { name: 'See all lists' })).toBeNull();
    });

    it("should say the title is on none of the viewer's Lists", async () => {
      openAt(movieListsPath('me'));
      servePaged({ url: LISTS_EXACT_URL, body: [] });
      renderPage('me');

      expect(await screen.findByText(/Not on any lists yet\./))
        .toBeInTheDocument();
    });
  });
});
