import { pagers } from '#test/beds/pagination/pagers.ts';
import { cardArtOf } from '#test/beds/media/cardArtOf.ts';
import { posterGrid } from '#test/beds/media/posterGrid.ts';
import { posterGridColumns } from '#test/beds/media/posterGridColumns.ts';
import { posterGridCells } from '#test/beds/media/posterGridCells.ts';
import { countStat } from '#test/beds/stats/countStat.ts';
import { queryCountStat } from '#test/beds/stats/queryCountStat.ts';
import { usePageParam } from '#lib/features/view-params/stores/usePageParam.ts';
import { InvalidateAction } from '#lib/requests/models/InvalidateAction.ts';
import { useDividers } from '#lib/stores/useDividers.ts';
import { RATINGS_PATH } from '#mocks/data/users/RATINGS_PATH.ts';
import { UserRatingsResponseMock } from '#mocks/data/users/response/UserRatingsResponseMock.ts';
import { USER_RATINGS_URL } from '#mocks/data/users/USER_RATINGS_URL.ts';
import { controlledBy } from '#test/beds/dom/controlledBy.ts';
import { expectOneSection } from '#test/beds/dom/expectOneSection.ts';
import { applyTerm } from '#test/beds/forms/applyTerm.ts';
import { renderFiltersPage } from '#test/beds/lists/renderFiltersPage.ts';
import { renderLatePage } from '#test/beds/lists/renderLatePage.ts';
import { openEyeMenu } from '#test/beds/menus/openEyeMenu.ts';
import { pressMenuCheckbox } from '#test/beds/menus/pressMenuCheckbox.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { recordSearches } from '#test/beds/request/recordSearches.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import { fakeReadGrace } from '#test/beds/store/fakeReadGrace.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { expectEyeKeepsPanelOpen } from '#test/beds/subnav/expectEyeKeepsPanelOpen.ts';
import { expectOneReplace } from '#test/beds/url/expectOneReplace.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import RatingsPage from './RatingsPage.svelte';

const renderPage = renderFiltersPage(RatingsPage, RATINGS_PATH);

const dayDivider = () =>
  screen.findByRole('button', { name: /^Thursday 16 January 2025/ });

const EMPTY = "You haven't rated anything yet.";
const EMPTY_FILTERED = 'Nothing matches these filters.';

beforeEach(() => {
  stubClientRects();
});

describe('section: RatingsPage', () => {
  it('should title the document Ratings', async () => {
    await renderPage();

    expect(document.title).toBe('Ratings · Trakt Classic');
  });

  describe('rows', () => {
    it('should show a card for each rating, with no title bar', async () => {
      const { container } = await renderPage();

      await waitFor(() => expect(posterGridCells(container)).toHaveLength(4));
      expect(container.querySelector('.trakt-list-title-bar')).toBeNull();
    });

    it('should draw the first rating as the cover, under the Ratings tab', async () => {
      const { container } = await renderPage();

      await waitFor(() =>
        expect(container.querySelector('img[data-position="cover"]'))
          .not.toBeNull()
      );
      expect(screen.getByRole('link', { name: 'Ratings' }))
        .toHaveAttribute('aria-current', 'page');
    });

    it('should draw Pagination over a later page', async () => {
      servePaged({
        url: USER_RATINGS_URL,
        body: UserRatingsResponseMock,
        page: 2,
        pageCount: 3,
      });
      await renderPage({ search: '?page=2' });

      expect(await screen.findAllByRole('navigation', { name: /^Pagination/ }))
        .toHaveLength(2);
    });
  });

  describe('card art', () => {
    it('should draw wide cards in 4, 3, 2 and 1 columns on Episodes, with no phone divider', async () => {
      const { container } = await renderPage({ filters: 'episodes/all' });

      await screen.findByRole('img', { name: 'Silo 1x01 screenshot' });

      const grid = posterGrid(container);
      expect(cardArtOf(container)).toEqual(['fanart']);
      expect(grid).toHaveAttribute('data-phone-divider', 'none');
      expect(posterGridColumns(grid)).toEqual(['4', '3', '2', '1']);
    });

    it('should keep posters on the mixed view', async () => {
      const { container } = await renderPage();

      await waitFor(() => expect(posterGridCells(container)).toHaveLength(4));

      expect(new Set(cardArtOf(container))).toEqual(new Set(['poster']));
      const grid = posterGrid(container);
      expect(grid).not.toHaveAttribute('data-phone-divider', 'none');
    });
  });

  describe('dividers', () => {
    it('should divide the ratings by the day they were rated, with no time spent', async () => {
      const { container } = await renderPage();

      expect(await dayDivider()).toHaveTextContent(
        /^Thursday 16 January 2025$/,
      );
      expect(posterGridCells(container)).toHaveLength(4);
    });

    it('should run the cards on with no dividers while the toggle is off', async () => {
      const { container } = await renderPage();
      await dayDivider();

      await userEvent.click(
        screen.getByRole('button', { name: 'Toggle Dividers' }),
      );

      await waitFor(() =>
        expect(screen.queryByRole('button', { name: /^Thursday/ })).toBeNull()
      );
      expect(posterGridCells(container)).toHaveLength(4);
    });

    it('should open with no dividers when they are stored off', async () => {
      useDividers().setShown(false);
      const { container } = await renderPage();

      await waitFor(() => expect(posterGridCells(container)).toHaveLength(4));

      expect(screen.queryByRole('button', { name: /^Thursday/ })).toBeNull();
    });

    it('should skip no heading level with the dividers off', async () => {
      useDividers().setShown(false);
      const { container } = await renderPage();
      await waitFor(() => expect(posterGridCells(container)).toHaveLength(4));

      expectOneSection('Ratings');
    });

    // Both pages are cached, so the swap to the second never shows a loading state.
    it('should show a hidden day again once the values change', async () => {
      servePaged({
        url: USER_RATINGS_URL,
        body: UserRatingsResponseMock,
        pageCount: 3,
      });
      await renderPage({ follows: true });
      const { replacePage } = await renderStore(() => usePageParam());
      await dayDivider();
      await replacePage(2);
      await dayDivider();
      await replacePage(1);
      await userEvent.click(await dayDivider());
      expect(await dayDivider()).toHaveAttribute('aria-expanded', 'false');

      await replacePage(2);

      await waitFor(async () =>
        expect(await dayDivider()).toHaveAttribute('aria-expanded', 'true')
      );
    });
  });

  describe('states', () => {
    it('should show no item count while the read loads', async () => {
      const read = holdRequest({ method: 'get', url: USER_RATINGS_URL });
      await renderPage();
      await read.requested;

      expect(queryCountStat('Items')).toBeNull();
    });

    it('should say nothing was rated when the ratings are empty', async () => {
      servePaged({ url: USER_RATINGS_URL, body: [] });
      await renderPage();

      expect(await screen.findByText(EMPTY)).toBeInTheDocument();
      expect(screen.queryByText(EMPTY_FILTERED)).toBeNull();
    });

    it.each([
      { name: 'a type', filters: 'movies/all' },
      { name: 'a rating', filters: 'all/8' },
    ])(
      'should give the filtered copy under $name with no ratings',
      async ({ filters }) => {
        servePaged({ url: USER_RATINGS_URL, body: [] });
        await renderPage({ filters });

        expect(await screen.findByText(EMPTY_FILTERED)).toBeInTheDocument();
        expect(screen.queryByText(EMPTY)).toBeNull();
      },
    );

    it.each([
      {
        of: 'the ratings',
        filters: '',
        hidden: 'watched',
        pageCount: 1,
      },
      {
        of: 'the ratings',
        filters: '',
        hidden: 'rated',
        pageCount: 3,
      },
      {
        of: 'one type',
        filters: 'movies/all',
        hidden: 'rated',
        pageCount: 3,
      },
      {
        of: 'one rating value',
        filters: 'all/10',
        hidden: 'rated',
        pageCount: 3,
      },
    ])(
      'should give the filtered copy when a hide of $hidden leaves none of $of, read in $pageCount',
      async ({ filters, hidden, pageCount }) => {
        servePaged({
          url: USER_RATINGS_URL,
          body: UserRatingsResponseMock.slice(0, 1),
          pageCount,
        });
        await renderPage({ filters, search: `?hide=${hidden}` });

        expect(await screen.findByText(EMPTY_FILTERED)).toBeInTheDocument();
        expect(screen.queryByText(EMPTY)).toBeNull();
      },
    );

    it('should say nothing was rated when a hide meets no ratings', async () => {
      servePaged({ url: USER_RATINGS_URL, body: [] });
      await renderPage({ search: '?hide=watched' });

      expect(await screen.findByText(EMPTY)).toBeInTheDocument();
      expect(screen.queryByText(EMPTY_FILTERED)).toBeNull();
    });
  });

  describe('stats', () => {
    it("should show the read's count", async () => {
      servePaged({
        url: USER_RATINGS_URL,
        body: UserRatingsResponseMock,
        itemCount: 641,
      });
      await renderPage();

      await waitFor(() =>
        expect(countStat('Items')).toHaveTextContent(/^641 Items$/)
      );
    });

    it("should show no count once a new type's read fails, the last count known", async () => {
      servePaged({
        url: USER_RATINGS_URL,
        body: UserRatingsResponseMock,
        itemCount: 641,
      });
      const { rerender } = await renderPage();
      await waitFor(() =>
        expect(countStat('Items')).toHaveTextContent(/^641 Items$/)
      );
      failOnce(USER_RATINGS_URL);

      await rerender({ filters: 'movies/all' });

      expect(await screen.findByRole('button', { name: 'Retry' }))
        .toBeInTheDocument();
      expect(queryCountStat('Items')).toBeNull();
    });
  });

  describe('reads', () => {
    it('should read a new type and rating when the route changes them', async () => {
      const { container, rerender } = await renderPage();
      await waitFor(() => expect(posterGridCells(container)).toHaveLength(4));

      await rerender({ filters: 'movies/all' });

      await waitFor(() => expect(posterGridCells(container)).toHaveLength(1));
      expect(screen.getByRole('button', { name: 'Type: Movies' }))
        .toBeInTheDocument();

      await rerender({ filters: 'all/8' });

      await waitFor(() =>
        expect(screen.getByRole('button', { name: 'Rating: 8 - Great' }))
          .toBeInTheDocument()
      );
      await waitFor(() => expect(posterGridCells(container)).toHaveLength(1));
    });

    it('should carry the path to the request', async () => {
      const requests = await captureRequests(async () => {
        const { container } = await renderPage({ filters: 'seasons/8' });

        await waitFor(() => expect(posterGridCells(container)).toHaveLength(1));
      }, { pathIncludes: RATINGS_PATH });

      expect(requests).toContain(`GET ${RATINGS_PATH}/seasons/8`);
    });

    it('should read a new page when the URL changes it', async () => {
      const searches = recordSearches(
        USER_RATINGS_URL,
        UserRatingsResponseMock,
      );
      await renderPage({ follows: true });
      // page.url is shared, so a second instance's write moves the page's read.
      const { replacePage } = await renderStore(() => usePageParam());
      await waitFor(() => expect(searches).toHaveLength(1));

      await replacePage(2);

      await waitFor(() =>
        expect(searches.map((search) => search.get('page')))
          .toEqual(['1', '2'])
      );
    });

    it('should replace a page past the last with the last page', async () => {
      servePaged({
        url: USER_RATINGS_URL,
        body: UserRatingsResponseMock,
        pageCount: 2,
      });
      await renderPage({ search: '?page=5' });

      await waitFor(() => expect(lastReplace()).toBe(`${RATINGS_PATH}?page=2`));
    });
  });

  describe('under a Hide', () => {
    it('should drop a late page in one replace, and page and count what the Hide leaves', async () => {
      const { container, waitForLateRequests } = await renderLatePage({
        url: USER_RATINGS_URL,
        body: UserRatingsResponseMock,
        renderPage,
      });
      await openEyeMenu();

      await pressMenuCheckbox('Hide Watched');

      await waitFor(() => expect(posterGridCells(container)).toHaveLength(3));
      await waitForLateRequests();
      expectOneReplace();
      expect(lastReplace()).toBe(`${RATINGS_PATH}?hide=watched`);
      expect(pagers()).toEqual([]);
      expect(countStat('Items')).toHaveTextContent(/^3 Items$/);
    });

    it('should settle a write once the Hide is cleared and its whole read has gone', async () => {
      const { container, invalidate } = await renderPage({
        search: '?hide=watched',
        follows: true,
      });
      await waitFor(() => expect(posterGridCells(container)).toHaveLength(3));
      await openEyeMenu();
      const { passReadGrace } = fakeReadGrace();

      await pressMenuCheckbox('Hide Watched');
      await waitFor(() => expect(posterGridCells(container)).toHaveLength(4));
      await passReadGrace();

      await expect(invalidate(InvalidateAction.Rated('movie'))).resolves
        .toBeUndefined();
    });
  });

  describe('with a term', () => {
    it('should drop a late page in one replace, and show and count the matches', async () => {
      const { container, waitForLateRequests } = await renderLatePage({
        url: USER_RATINGS_URL,
        body: UserRatingsResponseMock,
        renderPage,
      });

      await applyTerm('Filter by title', 'silo');

      await waitFor(() => expect(posterGridCells(container)).toHaveLength(3));
      await waitForLateRequests();
      expectOneReplace();
      expect(lastReplace()).toBe(`${RATINGS_PATH}?terms=silo`);
      expect(pagers()).toEqual([]);
      expect(countStat('Items')).toHaveTextContent(/^3 Items$/);
    });

    it.each([
      { name: 'alone', search: '?terms=lamb' },
      { name: 'with a Hide on', search: '?terms=lamb&hide=watched' },
    ])(
      'should give the filtered copy and count none when a term $name matches nothing',
      async ({ search }) => {
        await renderPage({ search });

        expect(await screen.findByText(EMPTY_FILTERED)).toBeInTheDocument();
        expect(screen.queryByText(EMPTY)).toBeNull();
        expect(countStat('Items')).toHaveTextContent(/^0 Items$/);
      },
    );
  });

  describe('the phone panel', () => {
    it('should stay open when the eye writes', async () => {
      await renderPage();

      await expectEyeKeepsPanelOpen();

      expect(lastReplace()).toBe(`${RATINGS_PATH}?fade=watched`);
      expect(controlledBy(screen.getByRole('button', { name: 'Options' })))
        .toHaveClass('is-open');
    });
  });
});
