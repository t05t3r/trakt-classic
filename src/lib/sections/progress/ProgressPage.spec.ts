import { countStat } from '#test/beds/stats/countStat.ts';
import { queryCountStat } from '#test/beds/stats/queryCountStat.ts';
import { goto } from '$app/navigation';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { FOREIGN_LIST_BY_ID } from '#mocks/data/lists/FOREIGN_LIST_BY_ID.ts';
import { FOREIGN_LIST_ID_ITEMS_URL } from '#mocks/data/lists/FOREIGN_LIST_ID_ITEMS_URL.ts';
import { FOREIGN_LIST_ID_URL } from '#mocks/data/lists/FOREIGN_LIST_ID_URL.ts';
import { ForeignListSummaryMappedMock } from '#mocks/data/lists/mapped/ForeignListSummaryMappedMock.ts';
import { ForeignListSummaryResponseMock } from '#mocks/data/lists/response/ForeignListSummaryResponseMock.ts';
import { OFFICIAL_LIST } from '#mocks/data/lists/OFFICIAL_LIST.ts';
import { OFFICIAL_LIST_ITEMS_URL } from '#mocks/data/lists/OFFICIAL_LIST_ITEMS_URL.ts';
import { server } from '#mocks/server.ts';
import { SILO } from '#mocks/data/media-actions/SILO.ts';
import { EpisodeSiloResponseMock } from '#mocks/data/summary/episodes/silo/response/EpisodeSiloResponseMock.ts';
import { ShowDevsResponseMock } from '#mocks/data/summary/shows/devs/ShowDevsResponseMock.ts';
import { ShowSiloResponseMock } from '#mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { LATEST_WATCHED_AT } from '#mocks/data/sync/LATEST_WATCHED_AT.ts';
import { WATCHED_PROGRESS_PATH } from '#mocks/data/sync/WATCHED_PROGRESS_PATH.ts';
import { WATCHED_PROGRESS_URL } from '#mocks/data/sync/WATCHED_PROGRESS_URL.ts';
import { DROPPED_URL } from '#mocks/data/users/DROPPED_URL.ts';
import { HIDE_PROGRESS_URL } from '#mocks/data/users/HIDE_PROGRESS_URL.ts';
import { PROGRESS_PATH } from '#mocks/data/users/PROGRESS_PATH.ts';
import { RESTORE_URL } from '#mocks/data/users/RESTORE_URL.ts';
import { SILO_DROPPED } from '#mocks/data/users/SILO_DROPPED.ts';
import { DroppedShowsResponseMock } from '#mocks/data/users/response/DroppedShowsResponseMock.ts';
import { settledButton } from '#test/beds/buttons/settledButton.ts';
import { waitForEnabled } from '#test/beds/buttons/waitForEnabled.ts';
import { answerDialog } from '#test/beds/dialogs/answerDialog.ts';
import { follows } from '#test/beds/dom/follows.ts';
import { expectOneSection } from '#test/beds/dom/expectOneSection.ts';
import { withEyeStates } from '#test/beds/filters/withEyeStates.ts';
import { applyTerm } from '#test/beds/forms/applyTerm.ts';
import { REMOVALS } from '#test/beds/focus/REMOVALS.ts';
import { posterStackSources } from '#test/beds/media/posterStackSources.ts';
import { renderFiltersPage } from '#test/beds/lists/renderFiltersPage.ts';
import { openMenuFromKeyboard } from '#test/beds/menus/openMenuFromKeyboard.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { notFound } from '#test/beds/request/notFound.ts';
import { holdPost } from '#test/beds/request/holdPost.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { movieListItem } from '#test/beds/request/movieListItem.ts';
import { showListItem } from '#test/beds/request/showListItem.ts';
import { serveSiloHidingSeasonTwo } from '#test/beds/progress/serveSiloHidingSeasonTwo.ts';
import { PROGRESS_PAGE_SIZE } from '#lib/utils/PROGRESS_PAGE_SIZE.ts';
import { pagedResponse } from '#test/beds/request/pagedResponse.ts';
import { recordBodies } from '#test/beds/request/recordBodies.ts';
import { recordSearches } from '#test/beds/request/recordSearches.ts';
import { ageLoadedData } from '#test/beds/query/ageLoadedData.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { valueObservable } from '#test/beds/store/valueObservable.ts';
import { useProgressParams } from '#lib/features/progress/stores/useProgressParams.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import { SILO_COMPLETE_ROW } from '#test/beds/request/SILO_COMPLETE_ROW.ts';
import { watchedProgressRow } from '#test/beds/request/watchedProgressRow.ts';
import { expectOneReplace } from '#test/beds/url/expectOneReplace.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { startNavigation } from '#test/beds/url/startNavigation.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import ProgressPage from './ProgressPage.svelte';

const renderPage = renderFiltersPage(ProgressPage, PROGRESS_PATH);

const SILO_ROW = watchedProgressRow({
  show: ShowSiloResponseMock,
  lastWatchedAt: LATEST_WATCHED_AT,
  aired: 10,
  completed: 4,
});

// Silo with the episodes before the next one watched.
const siloWatchedTo = (completed: number) =>
  watchedProgressRow({
    show: ShowSiloResponseMock,
    lastWatchedAt: LATEST_WATCHED_AT,
    aired: 10,
    completed,
    nextEpisode: {
      ...EpisodeSiloResponseMock,
      ids: { ...EpisodeSiloResponseMock.ids, trakt: 7001 + completed },
      number: completed + 1,
      title: `Episode ${completed + 1}`,
    },
  });

const DEVS_WATCHED_AT = '2025-01-30T23:12:41.000Z';

const devsWatchedTo = (completed: number) =>
  watchedProgressRow({
    show: ShowDevsResponseMock,
    lastWatchedAt: DEVS_WATCHED_AT,
    aired: 6,
    completed,
  });

const DEVS_ROW = devsWatchedTo(6);

// Devs under ids and a title of its own, so each row is its own show.
const devsNumbered = (index: number, completed = 3) =>
  watchedProgressRow({
    show: {
      ...ShowDevsResponseMock,
      title: `Devs ${index}`,
      ids: {
        ...ShowDevsResponseMock.ids,
        trakt: ShowDevsResponseMock.ids.trakt + index + 1,
        slug: `devs-${index}`,
      },
    },
    lastWatchedAt: DEVS_WATCHED_AT,
    aired: 6,
    completed,
  });

// The mocks drop Devs, and the page lists no dropped show.
const serveRows = (body: ReadonlyArray<unknown> = [SILO_ROW, DEVS_ROW]) => {
  servePaged({ url: DROPPED_URL, body: [] });
  servePaged({ url: WATCHED_PROGRESS_URL, body });
};

const rows = (container: HTMLElement) => [
  ...container.querySelectorAll<HTMLElement>('.trakt-progress-list > li'),
];

const fadedRows = (container: HTMLElement) =>
  rows(container).map((row) =>
    row.querySelector('.trakt-progress-row')?.classList.contains('is-faded')
  );

// The row's heading comes first; the card holds headings of its own.
const rowHeading = (row: HTMLElement) =>
  assertDefined(within(row).getAllByRole('heading', { level: 3 }).at(0));

const rowTitles = (container: HTMLElement) =>
  rows(container).map((row) => rowHeading(row).textContent?.trim());

// The card links to the show as well.
const titleLink = (row: HTMLElement) =>
  within(rowHeading(row)).getByRole('link');

const EMPTY_WATCHED = "You haven't started any shows yet.";
const EMPTY_HIDDEN = 'Every show is complete — nothing to hide.';
const EMPTY_SHOW = "This show isn't in your watched progress.";
const EMPTY_LIST = 'No show from this list is in your progress.';
const EMPTY_DROPPED = "You haven't dropped any shows.";
const EMPTY_FILTERED = 'Nothing matches these filters.';
const EMPTY_TEXTS = [
  EMPTY_WATCHED,
  EMPTY_HIDDEN,
  EMPTY_SHOW,
  EMPTY_LIST,
  EMPTY_DROPPED,
  EMPTY_FILTERED,
];

const LIST_SEARCH = `?list=${
  encodeURIComponent(`${FOREIGN_LIST_BY_ID.user}/${FOREIGN_LIST_BY_ID.slug}`)
}` as const;
const LIST_CLEAR = 'Back to all shows in progress';

const clearButton = () =>
  screen.queryByRole('button', { name: 'Back to all shows' });

const gear = () => screen.getByRole('button', { name: 'Options' });

const expectNoStats = () => {
  expect(queryCountStat('Watched')).toBeNull();
  expect(queryCountStat('Time left to watch')).toBeNull();
  expect(queryCountStat('shows')).toBeNull();
};

const expectEmptyText = async (text: string) => {
  expect(await screen.findByText(text)).toBeVisible();
  EMPTY_TEXTS.filter((other) => other !== text).forEach((other) =>
    expect(screen.queryByText(other)).toBeNull()
  );
};

const busy = (container: HTMLElement) =>
  container.querySelector('[aria-busy="true"]');

const expectLoading = (container: HTMLElement) => {
  expect(busy(container)).not.toBeNull();
  expect(rows(container)).toHaveLength(0);
  EMPTY_TEXTS.forEach((text) => expect(screen.queryByText(text)).toBeNull());
};

describe('section: ProgressPage', () => {
  const renderListed = async () => {
    serveRows();
    const page = await renderPage({ follows: true });
    // page.url is shared, so a second instance's write moves the page's.
    const { setStates, terms } = await renderStore(() =>
      useProgressParams(valueObservable(''))
    );
    await waitFor(() =>
      expect(rowTitles(page.container)).toEqual(['Silo', 'Devs'])
    );

    return { ...page, setStates, terms };
  };

  it('should title the document Progress', async () => {
    await renderPage();

    await waitFor(() =>
      expect(document.title).toBe('Progress · Trakt Classic')
    );
  });

  describe('rows', () => {
    it('should list a row for each watched show, the last watched first, with no title bar', async () => {
      serveRows([DEVS_ROW, SILO_ROW]);
      const { container } = await renderPage();

      await waitFor(() =>
        expect(rowTitles(container)).toEqual(['Silo', 'Devs'])
      );
      expect(container.querySelector('.trakt-list-title-bar')).toBeNull();
    });

    it('should sit under a section named Progress, with no heading level skipped', async () => {
      serveRows();
      const { container } = await renderPage();
      await waitFor(() =>
        expect(rowTitles(container)).toEqual(['Silo', 'Devs'])
      );

      expectOneSection('Progress');
    });

    it('should fade only the complete row under Fade', async () => {
      serveRows();
      const { container } = await renderPage({ search: '?fade=watched' });

      await waitFor(() =>
        expect(rowTitles(container)).toEqual(['Silo', 'Devs'])
      );
      expect(fadedRows(container)).toEqual([false, true]);
    });

    it('should draw the first row as the cover, under the Progress tab', async () => {
      serveRows();
      const { container } = await renderPage();

      await waitFor(() =>
        expect(container.querySelector('img[data-position="cover"]'))
          .not.toBeNull()
      );
      expect(screen.getByRole('link', { name: 'Progress' }))
        .toHaveAttribute('aria-current', 'page');
    });
  });

  describe('the eye', () => {
    it.each([
      { search: '', titles: ['Silo', 'Devs'] },
      { search: '?fade=watched', titles: ['Silo', 'Devs'] },
      { search: '?hide_completed=true', titles: ['Silo'] },
    ])(
      'should list $titles from one read of every row under "$search"',
      async ({ search, titles }) => {
        servePaged({ url: DROPPED_URL, body: [] });
        const searches = recordSearches(
          WATCHED_PROGRESS_URL,
          () => pagedResponse({ body: [SILO_ROW, DEVS_ROW] }),
        );
        const { container, waitForLateRequests } = await renderPage({ search });

        await waitFor(() => expect(rowTitles(container)).toEqual(titles));
        await waitForLateRequests();

        expect(rowTitles(container)).toEqual(titles);
        expect(searches.map((each) => each.get('hide_completed')))
          .toEqual([null]);
      },
    );

    it('should fade the complete row on a fade toggle, with no new read of the rows, the same list and no busy state', async () => {
      const { container, waitForLateRequests, setStates } =
        await renderListed();
      const list = container.querySelector('.trakt-progress-list');
      // Past the age at which a new observer of the rows would refetch them.
      ageLoadedData();

      const requests = await captureRequests(async () => {
        await setStates(withEyeStates({ watched: 'fade' }));
        await waitFor(() =>
          expect(fadedRows(container)).toEqual([false, true])
        );
        expect(busy(container)).toBeNull();
        await waitForLateRequests();
      }, { pathIncludes: WATCHED_PROGRESS_PATH });

      expect(requests).toEqual([]);
      expect(busy(container)).toBeNull();
      expect(container.querySelector('.trakt-progress-list')).toBe(list);
    });
  });

  describe('a change of the rows listed', () => {
    type Listed = Awaited<ReturnType<typeof renderListed>>;

    it.each([
      {
        name: 'Hide taking the complete row off',
        change: ({ setStates }: Listed) =>
          setStates(withEyeStates({ watched: 'hide' })),
        titles: ['Silo'],
      },
      {
        name: 'a term taking a show off',
        change: ({ terms }: Listed) => terms.set('dev'),
        titles: ['Devs'],
      },
      {
        name: 'another sort',
        change: ({ rerender }: Listed) =>
          rerender({ filters: 'watched/title/asc' }),
        titles: ['Devs', 'Silo'],
      },
      {
        name: 'the reversed sort',
        change: ({ rerender }: Listed) =>
          rerender({ filters: 'watched/added/desc' }),
        titles: ['Devs', 'Silo'],
      },
    ])(
      'should show $name with no new read of the rows',
      async ({ change, titles }) => {
        const listed = await renderListed();
        const { container, waitForLateRequests } = listed;

        const requests = await captureRequests(async () => {
          await change(listed);
          await waitFor(() => expect(rowTitles(container)).toEqual(titles));
          await waitForLateRequests();
        }, { pathIncludes: WATCHED_PROGRESS_PATH });

        expect(requests).toEqual([]);
        expect(rowTitles(container)).toEqual(titles);
        expect(busy(container)).toBeNull();
      },
    );
  });

  describe('states', () => {
    it.each([
      { name: 'no show', search: '', body: [], text: EMPTY_WATCHED },
      {
        name: 'no show while hiding',
        search: '?hide_completed=true',
        body: [],
        text: EMPTY_WATCHED,
      },
      {
        name: 'no show while hiding by another state',
        search: '?hide=rated',
        body: [],
        text: EMPTY_WATCHED,
      },
      {
        name: 'every show complete while hiding',
        search: '?hide_completed=true',
        body: [DEVS_ROW],
        text: EMPTY_HIDDEN,
      },
      {
        name: 'every show complete while hiding and fading',
        search: '?hide_completed=true&fade=rated',
        body: [DEVS_ROW],
        text: EMPTY_HIDDEN,
      },
      {
        name: 'every show hidden by another state',
        search: '?hide=rated',
        body: [SILO_ROW],
        text: EMPTY_FILTERED,
      },
      {
        name: 'every show hidden by Watched and another state',
        search: '?hide_completed=true&hide=rated',
        body: [SILO_ROW, DEVS_ROW],
        text: EMPTY_FILTERED,
      },
      {
        name: 'a complete show of its own page while hiding',
        search: `?show=${ShowDevsResponseMock.ids.trakt}&hide_completed=true`,
        body: [DEVS_ROW],
        text: EMPTY_SHOW,
      },
      {
        name: 'a show of its own page hidden by another state',
        search: `?show=${SILO.id}&hide=rated`,
        body: [SILO_ROW],
        text: EMPTY_FILTERED,
      },
      {
        name: 'a show matching no row while hiding by another state',
        search: '?show=4242&hide=rated',
        body: [SILO_ROW],
        text: EMPTY_SHOW,
      },
      {
        name: 'a show matching no row',
        search: '?show=4242',
        body: [SILO_ROW],
        text: EMPTY_SHOW,
      },
      {
        name: 'a show matching no row while hiding',
        search: '?show=4242&hide_completed=true',
        body: [SILO_ROW],
        text: EMPTY_SHOW,
      },
      {
        name: 'a list holding no row',
        search: LIST_SEARCH,
        body: [SILO_ROW],
        text: EMPTY_LIST,
      },
      {
        name: 'a list holding no row while hiding',
        search: `${LIST_SEARCH}&hide_completed=true`,
        body: [SILO_ROW],
        text: EMPTY_LIST,
      },
      {
        name: 'a show matching no row in a list holding no row',
        search: `${LIST_SEARCH}&show=4242`,
        body: [SILO_ROW],
        text: EMPTY_SHOW,
      },
      {
        name: 'a term matching no show',
        search: '?terms=lamb',
        body: [SILO_ROW],
        text: EMPTY_FILTERED,
      },
      {
        name: 'a term with no show to match',
        search: '?terms=lamb',
        body: [],
        text: EMPTY_FILTERED,
      },
      {
        name: 'a term matching no show while hiding',
        search: '?terms=lamb&hide_completed=true',
        body: [DEVS_ROW],
        text: EMPTY_FILTERED,
      },
      {
        name: 'every match of a term complete while hiding',
        search: '?terms=devs&hide_completed=true',
        body: [SILO_ROW, DEVS_ROW],
        text: EMPTY_FILTERED,
      },
      {
        name: 'a term that does not match the show of its own page',
        search: `?terms=lamb&show=${SILO.id}`,
        body: [SILO_ROW],
        text: EMPTY_FILTERED,
      },
      {
        name: 'a term in a list holding no row',
        search: `${LIST_SEARCH}&terms=silo`,
        body: [SILO_ROW],
        text: EMPTY_FILTERED,
      },
    ])('should give its own copy for $name', async ({ search, body, text }) => {
      serveRows(body);
      // A movie that shares the show's id lists no show.
      servePaged({
        url: FOREIGN_LIST_ID_ITEMS_URL,
        body: [movieListItem(SILO.id)],
      });
      await renderPage({ search });

      await expectEmptyText(text);
    });
  });

  describe('stats', () => {
    it('should show no stat until the rows land, then every sum at once', async () => {
      serveRows();
      const read = holdRequest({ method: 'get', url: WATCHED_PROGRESS_URL });
      await renderPage();
      await read.requested;

      expectNoStats();

      read.release();

      await waitFor(() =>
        expect(countStat('shows')).toHaveTextContent(/^2 shows$/)
      );
      expect(countStat('Watched'))
        .toHaveTextContent(/^62% Watched 10 \/ 16 episodes$/);
      expect(countStat('Time left to watch')).toBeInTheDocument();
    });
  });

  describe('pages', () => {
    it('should replace a page past the last with the last page', async () => {
      serveRows();
      await renderPage({ search: '?fade=watched&page=5' });

      await waitFor(() =>
        expect(lastReplace()).toBe(`${PROGRESS_PATH}?fade=watched`)
      );
    });

    it('should replace a page past the last that a navigation reaches on a warm cache, once it lands, and list the rows', async () => {
      serveRows();
      const { container, waitForLateRequests } = await renderPage({
        follows: true,
      });
      await waitFor(() => expect(rows(container)).toHaveLength(2));
      const navigation = startNavigation('popstate');

      // The URL moves while the navigation is in flight, as SvelteKit's does.
      await goto(`${PROGRESS_PATH}?page=5`);
      await waitForLateRequests();
      const beforeLanding = vi.mocked(goto).mock.calls.length;
      navigation.land();

      // The rows shown before stay, busy, while the page past the last loads.
      await waitFor(() => expect(lastReplace()).toBe(PROGRESS_PATH));
      expect(beforeLanding).toBe(1);
      await waitFor(() => expect(busy(container)).toBeNull());
      expect(rows(container)).toHaveLength(2);
    });
  });

  describe('the title filter', () => {
    it('should drop the page in one replace, and list and count the matches', async () => {
      stubClientRects();
      serveRows([
        SILO_ROW,
        ...Array.from(
          { length: PROGRESS_PAGE_SIZE },
          (_, index) => devsNumbered(index),
        ),
      ]);
      const { container, waitForLateRequests } = await renderPage({
        search: '?page=2',
        follows: true,
      });
      await waitFor(() => expect(rows(container)).toHaveLength(1));

      await applyTerm('Filter by title', 'silo');

      await waitFor(() => expect(rowTitles(container)).toEqual(['Silo']));
      await waitForLateRequests();
      expectOneReplace();
      expect(lastReplace()).toBe(`${PROGRESS_PATH}?terms=silo`);
      expect(countStat('show')).toHaveTextContent(/^1 show$/);
      expect(countStat('Watched'))
        .toHaveTextContent(/^40% Watched 4 \/ 10 episodes$/);
    });

    it.each([
      { name: 'the watched view', filters: '' },
      { name: 'the dropped view', filters: 'dropped' },
    ])(
      'should show every stat at zero on $name when a term matches nothing',
      async ({ filters }) => {
        servePaged({ url: DROPPED_URL, body: DroppedShowsResponseMock });
        servePaged({ url: WATCHED_PROGRESS_URL, body: [SILO_ROW, DEVS_ROW] });
        await renderPage({ filters, search: '?terms=lamb' });

        await expectEmptyText(EMPTY_FILTERED);

        expect(countStat('shows')).toHaveTextContent(/^0 shows$/);
        expect(countStat('Watched'))
          .toHaveTextContent(/^0% Watched 0 \/ 0 episodes$/);
        expect(countStat('Time left to watch'))
          .toHaveTextContent(/^0m Time left to watch 0 episodes$/);
      },
    );
  });

  describe('the show filter', () => {
    it('should narrow the rows to the show, under a band that clears it', async () => {
      serveRows();
      const { container } = await renderPage({ search: `?show=${SILO.id}` });

      await waitFor(() => expect(rowTitles(container)).toEqual(['Silo']));
      expect(clearButton()).toHaveTextContent(/^Back to all shows$/);
    });

    it('should keep the band over a show that matches no row', async () => {
      serveRows();
      await renderPage({ search: '?show=4242' });

      expect(await screen.findByText(EMPTY_SHOW)).toBeVisible();
      expect(clearButton()).toBeVisible();
    });

    it('should show no band with no show', async () => {
      serveRows();
      const { container } = await renderPage();

      await waitFor(() => expect(rows(container)).toHaveLength(2));
      expect(clearButton()).toBeNull();
    });

    it('should replace the URL without the show and the page, keeping the rest', async () => {
      serveRows();
      await renderPage({
        search: `?show=${SILO.id}&page=2&hide_completed=true`,
      });

      await userEvent.click(
        await screen.findByRole('button', { name: 'Back to all shows' }),
      );

      await waitFor(() =>
        expect(lastReplace()).toBe(`${PROGRESS_PATH}?hide_completed=true`)
      );
    });

    describe('once cleared', () => {
      const renderNarrowed = async () => {
        serveRows();
        const { container } = await renderPage({
          follows: true,
          show: SILO.id,
        });
        await waitFor(() => expect(rowTitles(container)).toEqual(['Silo']));

        return container;
      };

      it('should list every row again', async () => {
        const container = await renderNarrowed();

        await userEvent.click(
          await screen.findByRole('button', { name: 'Back to all shows' }),
        );

        await waitFor(() =>
          expect(rowTitles(container)).toEqual(['Silo', 'Devs'])
        );
        expect(clearButton()).toBeNull();
      });

      it.each(REMOVALS)(
        "should hand the button's focus to the phone gear, where removal $removal",
        async ({ emulate }) => {
          emulate();
          await renderNarrowed();

          clearButton()?.focus();
          await userEvent.keyboard('{Enter}');

          await waitFor(() => expect(clearButton()).toBeNull());
          await waitFor(() => expect(gear()).toHaveFocus());
        },
      );
    });
  });

  describe('the list filter', () => {
    const DEVS_ID = ShowDevsResponseMock.ids.trakt;

    const serveDevsListRows = () => {
      serveRows();
      servePaged({
        url: FOREIGN_LIST_ID_ITEMS_URL,
        body: [showListItem(DEVS_ID)],
      });
    };

    it('should narrow the rows to the shows the list holds', async () => {
      serveDevsListRows();
      const { container } = await renderPage({ search: LIST_SEARCH });

      await waitFor(() => expect(rowTitles(container)).toEqual(['Devs']));
      expect(clearButton()).toBeNull();
    });

    it('should narrow the rows to the show and the list together', async () => {
      serveDevsListRows();
      const { container } = await renderPage({
        search: `${LIST_SEARCH}&show=${SILO.id}`,
      });

      // Each filter alone keeps a row: the show keeps Silo, the list keeps Devs.
      expect(await screen.findByText(EMPTY_SHOW)).toBeVisible();
      expect(rows(container)).toEqual([]);
      expect(clearButton()).toBeVisible();
    });

    it("should show no stat once the list's read fails, the unfiltered page's stats known", async () => {
      serveRows();
      await renderPage({ follows: true });
      await waitFor(() =>
        expect(countStat('shows')).toHaveTextContent(/^2 shows$/)
      );
      servePaged({ url: FOREIGN_LIST_ID_ITEMS_URL, body: [] });
      failOnce(FOREIGN_LIST_ID_ITEMS_URL);

      await goto(`${PROGRESS_PATH}${LIST_SEARCH}`);

      expect(await screen.findByRole('button', { name: 'Retry' }))
        .toBeInTheDocument();
      expectNoStats();
    });

    it("should keep the unfiltered page's rows and stats, busy, until the list's read is ready", async () => {
      serveRows();
      const { container } = await renderPage({ follows: true });
      await waitFor(() => expect(rows(container)).toHaveLength(2));
      const unfiltered = rows(container);
      expect(countStat('shows')).toHaveTextContent(/^2 shows$/);
      servePaged({ url: FOREIGN_LIST_ID_ITEMS_URL, body: [] });
      const read = holdRequest({
        method: 'get',
        url: FOREIGN_LIST_ID_ITEMS_URL,
      });

      await goto(`${PROGRESS_PATH}${LIST_SEARCH}`);
      await read.requested;
      await waitNegativeClaim();

      const held = rows(container);
      expect(held).toHaveLength(unfiltered.length);
      unfiltered.forEach((row, index) => expect(held.at(index)).toBe(row));
      expect(busy(container)).not.toBeNull();
      expect(screen.queryByText(EMPTY_LIST)).toBeNull();
      expect(countStat('shows')).toHaveTextContent(/^2 shows$/);

      read.release();

      expect(await screen.findByText(EMPTY_LIST)).toBeVisible();
      expect(rows(container)).toHaveLength(0);
      expect(busy(container)).toBeNull();
    });

    it('should give a show of the list never started a row, with a status menu only once a watch has it served', async () => {
      const bravo = { title: 'Bravo', aired_episodes: 6 };
      const item = showListItem(7, bravo);
      serveRows([DEVS_ROW]);
      servePaged({
        url: FOREIGN_LIST_ID_ITEMS_URL,
        body: [showListItem(DEVS_ID), item],
      });
      const { container } = await renderPage({ search: LIST_SEARCH });
      await waitFor(() =>
        expect(rowTitles(container)).toEqual(['Devs', 'Bravo'])
      );
      expect(countStat('shows')).toHaveTextContent(/^2 shows$/);
      const [devs, added] = rows(container).map((row) => within(row));
      expect(
        await assertDefined(devs).findByRole('button', { name: 'Caught Up' }),
      )
        .toBeVisible();
      expect(assertDefined(added).queryByRole('button', { name: 'Watching' }))
        .toBeNull();

      const row = assertDefined(rows(container).at(1));
      const watch = await settledButton('Mark "Bravo" as watched', row);
      serveRows([
        watchedProgressRow({
          show: item.show,
          lastWatchedAt: LATEST_WATCHED_AT,
          aired: 6,
          completed: 6,
        }),
        DEVS_ROW,
      ]);
      await userEvent.click(watch);
      await answerDialog('Mark as watched?', 'Mark as Watched');

      expect(await within(row).findByRole('button', { name: 'Caught Up' }))
        .toBeVisible();
      expect(rowTitles(container)).toEqual(['Bravo', 'Devs']);
    });

    it('should not narrow the dropped view', async () => {
      servePaged({ url: DROPPED_URL, body: DroppedShowsResponseMock });
      servePaged({ url: WATCHED_PROGRESS_URL, body: [SILO_ROW, DEVS_ROW] });
      servePaged({
        url: FOREIGN_LIST_ID_ITEMS_URL,
        body: [showListItem(SILO.id)],
      });
      const { container } = await renderPage({
        filters: 'dropped',
        search: LIST_SEARCH,
      });

      await waitFor(() => expect(rowTitles(container)).toEqual(['Devs']));
    });

    describe('the banner', () => {
      const LINE = 'Displaying shows from this list';

      const banner = async () =>
        assertDefined(
          (await screen.findByText(LINE)).closest<HTMLElement>(
            '.trakt-filter-banner',
          ),
        );

      const listName = async () =>
        (await screen.findByText(/./, { selector: '.banner-name' }))
          .textContent;

      const stripedSlots = (element: HTMLElement) =>
        element.querySelectorAll('.poster-stack-slot').length;

      it('should name a personal List, credit its owner and fan its posters, striping the slots its count leaves', async () => {
        const posters = ForeignListSummaryMappedMock.posters.slice(0, 2);
        server.use(
          http.get(FOREIGN_LIST_ID_URL, () =>
            HttpResponse.json({
              ...ForeignListSummaryResponseMock,
              images: {
                posters: ForeignListSummaryResponseMock.images?.posters
                  ?.slice(0, 2),
              },
            })),
        );
        serveDevsListRows();
        await renderPage({ search: LIST_SEARCH });

        expect(await listName()).toBe('Digitally Released Series');
        const shown = await banner();
        expect(
          within(shown).getByRole('heading', { name: /^by Harry Du Bois/ }),
        )
          .toBeVisible();
        await waitFor(() =>
          expect(posterStackSources(shown))
            .toEqual(posters.map(({ url }) => url.thumb))
        );
        expect(stripedSlots(shown)).toBe(3);
      });

      it("should skip no heading level from the section's name to the List's, its owner and the rows", async () => {
        serveDevsListRows();
        const { container } = await renderPage({ search: LIST_SEARCH });
        await waitFor(() => expect(rowTitles(container)).toEqual(['Devs']));
        expect(await listName()).toBe('Digitally Released Series');

        expect(
          within(await banner()).getByRole('heading', { name: /^by / }),
        ).toBeInTheDocument();
        expectOneSection('Progress');
      });

      it("should show no count of the List's items", async () => {
        serveDevsListRows();
        await renderPage({ search: LIST_SEARCH });

        expect(await listName()).toBe('Digitally Released Series');
        const shown = await banner();
        await waitFor(() => expect(posterStackSources(shown)).not.toEqual([]));
        expect(shown.textContent).not.toMatch(/\d/);
      });

      it('should keep the line, the X and an empty fan, with no name or owner, once the summary read fails', async () => {
        server.use(http.get(FOREIGN_LIST_ID_URL, notFound));
        serveDevsListRows();
        const { container, waitForLateRequests } = await renderPage({
          search: LIST_SEARCH,
        });
        await waitFor(() => expect(rowTitles(container)).toEqual(['Devs']));
        await waitForLateRequests();

        const shown = await banner();
        expect(within(shown).getByRole('button', { name: LIST_CLEAR }))
          .toBeVisible();
        expect(posterStackSources(shown)).toEqual([]);
        expect(stripedSlots(shown)).toBe(0);
        expect(shown.querySelector('.banner-name')).toBeNull();
        expect(within(shown).queryByRole('heading', { name: /^by / }))
          .toBeNull();
      });

      it('should name an official List and credit it to Trakt', async () => {
        serveRows();
        servePaged({
          url: OFFICIAL_LIST_ITEMS_URL,
          body: [showListItem(SILO.id)],
        });
        const { container } = await renderPage({
          search: `?list=${OFFICIAL_LIST.id}`,
        });

        await waitFor(() => expect(rowTitles(container)).toEqual(['Silo']));
        expect(await listName()).toBe('Heretic Collection');
        expect(
          within(await banner()).getByRole('heading', { name: 'by Trakt' }),
        )
          .toBeVisible();
      });

      it('should name the watchlist and credit it to the viewer', async () => {
        serveRows();
        await renderPage({
          search: `?list=${encodeURIComponent('me/watchlist')}`,
        });

        expect(await listName()).toBe('Watchlist');
        expect(
          within(await banner()).getByRole('heading', {
            name: /^by Harry Du Bois/,
          }),
        ).toBeVisible();
      });

      it('should replace the URL without the list and the page, keeping the rest', async () => {
        serveDevsListRows();
        await renderPage({
          search: `${LIST_SEARCH}&page=2&hide_completed=true`,
        });
        const clear = await screen.findByRole('button', { name: LIST_CLEAR });
        // The page's own correction of page 2, which would else come after the press.
        await waitFor(() =>
          expect(lastReplace()).toBe(
            `${PROGRESS_PATH}${LIST_SEARCH}&hide_completed=true`,
          )
        );

        await userEvent.click(clear);

        await waitFor(() =>
          expect(lastReplace()).toBe(`${PROGRESS_PATH}?hide_completed=true`)
        );
      });

      it('should stack the banner over the button that clears the show while both filters apply', async () => {
        serveRows();
        servePaged({
          url: FOREIGN_LIST_ID_ITEMS_URL,
          body: [showListItem(SILO.id), showListItem(DEVS_ID)],
        });
        await renderPage({ search: `${LIST_SEARCH}&show=${SILO.id}` });

        const listClear = await screen.findByRole('button', {
          name: LIST_CLEAR,
        });
        const showClear = assertDefined(clearButton());

        expect(follows(listClear, showClear)).toBe(true);
        expect(await banner()).not.toContainElement(showClear);
      });

      it.each(REMOVALS)(
        "should hand the X's focus to the phone gear once cleared, where removal $removal",
        async ({ emulate }) => {
          emulate();
          serveDevsListRows();
          const { container } = await renderPage({
            follows: true,
            search: LIST_SEARCH,
          });
          await waitFor(() => expect(rowTitles(container)).toEqual(['Devs']));

          screen.getByRole('button', { name: LIST_CLEAR }).focus();
          await userEvent.keyboard('{Enter}');

          await waitFor(() =>
            expect(rowTitles(container)).toEqual(['Silo', 'Devs'])
          );
          expect(screen.queryByRole('button', { name: LIST_CLEAR })).toBeNull();
          await waitFor(() => expect(gear()).toHaveFocus());
        },
      );
    });
  });

  describe('the dropped view', () => {
    const DEVS_DROPPED = assertDefined(DroppedShowsResponseMock.at(0));

    // Silo was watched last, so it lists first under the default Watched Date.
    const serveDropped = (
      { dropped = [SILO_DROPPED, DEVS_DROPPED], body = [SILO_ROW, DEVS_ROW] }: {
        dropped?: ReadonlyArray<unknown>;
        body?: ReadonlyArray<unknown>;
      } = {},
    ) => {
      servePaged({ url: DROPPED_URL, body: dropped });
      servePaged({ url: WATCHED_PROGRESS_URL, body });
    };

    const renderDropped = (search = '') =>
      renderPage({ filters: 'dropped', search });

    it('should title the document and its section Dropped progress', async () => {
      serveDropped();
      await renderDropped();

      await waitFor(() =>
        expect(document.title).toBe('Dropped progress · Trakt Classic')
      );
      expect(await screen.findByRole('heading', { level: 2 }))
        .toHaveAccessibleName('Dropped progress');
    });

    it('should stay busy, with no rows, no copy and no stats, while the rows load', async () => {
      serveDropped();
      const read = holdRequest({ method: 'get', url: WATCHED_PROGRESS_URL });
      const { container } = await renderDropped();
      await read.requested;

      expect(screen.getByRole('button', { name: 'View: Dropped' }))
        .toBeVisible();
      expectLoading(container);
      expectNoStats();
    });

    it('should list a row for each dropped show, by Watched Date, and sum them', async () => {
      serveDropped();
      const { container } = await renderDropped();

      await waitFor(() =>
        expect(rowTitles(container)).toEqual(['Silo', 'Devs'])
      );
      expect(countStat('shows')).toHaveTextContent(/^2 shows$/);
    });

    it('should badge and date each dropped row, and no watched one', async () => {
      serveDropped({ dropped: [DEVS_DROPPED] });
      const { container, rerender } = await renderPage();
      await waitFor(() => expect(rowTitles(container)).toEqual(['Silo']));
      expect(container.querySelector('.trakt-dropped-badge')).toBeNull();

      await rerender({ filters: 'dropped' });

      await waitFor(() => expect(rowTitles(container)).toEqual(['Devs']));
      const devs = assertDefined(rows(container).at(0));
      expect(devs.querySelector('.trakt-dropped-badge')).not.toBeNull();
      expect(within(devs).getByRole('button', { name: /^Dropped/ }))
        .toBeVisible();
    });

    it.each([
      {
        name: 'no dropped show',
        search: '',
        dropped: [],
        text: EMPTY_DROPPED,
      },
      {
        name: 'no dropped show while hiding',
        search: '?hide_completed=true&hide=rated',
        dropped: [],
        text: EMPTY_DROPPED,
      },
      {
        name: 'Hide taking every dropped row off',
        search: '?hide_completed=true',
        dropped: [DEVS_DROPPED],
        text: EMPTY_FILTERED,
      },
      {
        name: 'another state taking every dropped row off',
        search: '?hide=dropped',
        dropped: [DEVS_DROPPED],
        text: EMPTY_FILTERED,
      },
      {
        name: 'a term matching no dropped show',
        search: '?terms=lamb',
        dropped: [DEVS_DROPPED],
        text: EMPTY_FILTERED,
      },
      {
        name: 'a term matching no dropped show while hiding',
        search: '?terms=silo&hide_completed=true',
        dropped: [DEVS_DROPPED],
        text: EMPTY_FILTERED,
      },
    ])(
      'should give its own copy for $name',
      async ({ search, dropped, text }) => {
        serveDropped({ dropped });
        await renderDropped(search);

        await expectEmptyText(text);
      },
    );

    it.each([
      { read: 'progress', url: WATCHED_PROGRESS_URL },
      { read: 'dropped', url: DROPPED_URL },
    ])(
      'should show the error box and land the rows on Retry, where the $read read fails',
      async ({ url }) => {
        serveDropped();
        failOnce(url);
        const { container } = await renderDropped();

        await userEvent.click(
          await screen.findByRole('button', { name: 'Retry' }),
        );

        await waitFor(() =>
          expect(rowTitles(container)).toEqual(['Silo', 'Devs'])
        );
      },
    );

    it('should stay on the first page Hide resets to, with no page clamp writing over the reset', async () => {
      // Three pages, two once Hide takes the complete rows off, so the page Hide leaves lies past the last.
      const completeRows = PROGRESS_PAGE_SIZE / 2;
      const body = Array.from(
        { length: 2 * PROGRESS_PAGE_SIZE + 1 },
        (_, index) => devsNumbered(index, index < completeRows ? 6 : 3),
      );
      serveDropped({
        dropped: body.map(({ show }) => ({ ...DEVS_DROPPED, show })),
        body,
      });
      const { container, waitForLateRequests } = await renderPage({
        filters: 'dropped',
        search: '?page=3',
        follows: true,
      });
      // page.url is shared, so a second instance's write moves the page's.
      const { setStates } = await renderStore(() =>
        useProgressParams(valueObservable('dropped'))
      );
      await waitFor(() => expect(rows(container)).toHaveLength(1));

      await setStates(withEyeStates({ watched: 'hide' }));

      await waitFor(() =>
        expect(rows(container)).toHaveLength(PROGRESS_PAGE_SIZE)
      );
      await waitForLateRequests();
      expect(lastReplace()).toBe(
        `${PROGRESS_PATH}/dropped?hide_completed=true`,
      );
      expect(rows(container)).toHaveLength(PROGRESS_PAGE_SIZE);
      const complete = body.slice(0, completeRows).map(({ show }) =>
        show.title
      );
      expect(rowTitles(container).filter((title) => complete.includes(title)))
        .toEqual([]);
    });

    it("should swap the watched view's rows for the dropped ones on a change to it", async () => {
      serveDropped({ dropped: [DEVS_DROPPED] });
      const { container, rerender } = await renderPage();
      await waitFor(() => expect(rowTitles(container)).toEqual(['Silo']));

      await rerender({ filters: 'dropped' });

      await waitFor(() => expect(rowTitles(container)).toEqual(['Devs']));
      expect(document.title).toBe('Dropped progress · Trakt Classic');
    });

    describe('a row restored', () => {
      it.each(
        REMOVALS.flatMap((removal) => [
          {
            ...removal,
            restored: 'Silo',
            status: 'Dropped 1 Jun 2023',
            next: 'Devs',
            to: 'next',
          },
          {
            ...removal,
            restored: 'Devs',
            status: 'Dropped 1 Feb 2024',
            next: 'Silo',
            to: 'previous',
          },
        ]),
      )(
        'should leave once confirmed and hand the focus to the $to row, restoring $restored, where removal $removal',
        async ({ emulate, restored, status, next }) => {
          stubClientRects();
          serveDropped();
          const { container } = await renderDropped();
          await waitFor(() => expect(rows(container)).toHaveLength(2));
          const cells = rows(container);
          const leaving = assertDefined(
            cells.find((cell) =>
              rowHeading(cell).textContent?.trim() === restored
            ),
          );
          const staying = assertDefined(
            cells.find((cell) => cell !== leaving),
          );
          const statusButton = await waitForEnabled(
            await within(leaving).findByRole('button', { name: status }),
          );
          const write = holdPost(RESTORE_URL);
          emulate();

          await openMenuFromKeyboard(statusButton, status);
          await userEvent.keyboard('{ArrowDown}{Enter}');
          await answerDialog('Restore this show?', 'Yes, restore it!');

          await waitFor(() => expect(leaving.isConnected).toBe(false));
          expect(within(staying).getAllByRole('link', { name: next }).at(0))
            .toHaveFocus();

          serveDropped({
            dropped: [restored === 'Silo' ? DEVS_DROPPED : SILO_DROPPED],
          });
          await write.requested;
          write.release();
          await waitFor(() => expect(rowTitles(container)).toEqual([next]));
          expect(within(staying).getAllByRole('link', { name: next }).at(0))
            .toHaveFocus();
        },
      );
    });
  });

  describe('a row that leaves', () => {
    // Silo's last aired episode is next, so watching it completes the show.
    const SILO_LAST_ROW = siloWatchedTo(9);

    const DEVS_LEFT_ROW = devsWatchedTo(3);

    it.each(REMOVALS)(
      'should hand the focus to the next row under Hide, where removal $removal',
      async ({ emulate }) => {
        serveRows([SILO_LAST_ROW, DEVS_LEFT_ROW]);
        const { container } = await renderPage({
          search: '?hide_completed=true',
        });
        await waitFor(() => expect(rows(container)).toHaveLength(2));
        const [first, second] = rows(container);
        const silo = assertDefined(first);
        const devs = assertDefined(second);
        const watch = await settledButton('Mark "Episode 10" as watched', silo);
        emulate();

        serveRows([SILO_COMPLETE_ROW, DEVS_LEFT_ROW]);
        watch.focus();
        await userEvent.keyboard('{Enter}');

        await waitFor(() => expect(silo.isConnected).toBe(false));
        expect(within(devs).getAllByRole('link', { name: 'Devs' }).at(0))
          .toHaveFocus();
      },
    );

    it('should hand the focus to the next row once a confirmed hide of the whole show takes its row out', async () => {
      stubClientRects();
      serveRows([SILO_ROW, DEVS_LEFT_ROW]);
      const bodies = recordBodies(HIDE_PROGRESS_URL, { status: 201 });
      const { container } = await renderPage();
      await waitFor(() => expect(rows(container)).toHaveLength(2));
      const [first, second] = rows(container);
      const silo = assertDefined(first);
      const devs = assertDefined(second);
      await userEvent.click(
        within(silo).getByRole('button', { name: 'Seasons' }),
      );
      await userEvent.click(
        await waitForEnabled(
          await within(silo).findByRole('button', { name: 'Season 1 actions' }),
        ),
      );
      await userEvent.click(
        await screen.findByRole('menuitem', {
          name: 'Hide Season 1 and later',
        }),
      );

      serveRows([DEVS_LEFT_ROW]);
      await answerDialog('Hide the whole show?', 'Yes, hide it!');

      await waitFor(() => expect(silo.isConnected).toBe(false));
      expect(bodies).toHaveLength(1);
      expect(within(devs).getAllByRole('link', { name: 'Devs' }).at(0))
        .toHaveFocus();
    });
  });

  describe('a row that stays', () => {
    const watchNextOnSilo = async (
      { search = '', emulate }: { search?: string; emulate: () => void },
    ) => {
      serveRows([siloWatchedTo(4), DEVS_ROW]);
      const { container } = await renderPage({ search });
      await waitFor(() => expect(rows(container)).not.toHaveLength(0));
      const silo = assertDefined(rows(container).at(0));
      const watch = await settledButton('Mark "Episode 5" as watched', silo);
      emulate();

      serveRows([siloWatchedTo(5), DEVS_ROW]);
      watch.focus();
      await userEvent.keyboard('{Enter}');

      await settledButton('Mark "Episode 6" as watched', silo);
      return silo;
    };

    it.each(REMOVALS)(
      "should keep the focus on the row's title link once the next episode lands, where removal $removal",
      async ({ emulate }) => {
        const silo = await watchNextOnSilo({ emulate });

        expect(titleLink(silo)).toHaveFocus();
      },
    );

    it.each(REMOVALS)(
      "should keep the focus on the only row's title link under a show, where removal $removal",
      async ({ emulate }) => {
        const silo = await watchNextOnSilo({
          search: `?show=${SILO.id}`,
          emulate,
        });

        expect(titleLink(silo)).toHaveFocus();
      },
    );
  });

  // The global IntersectionObserver mock reports every row in view.
  describe("the rows' own reads", () => {
    const FULL_PAGE_OF_OTHERS = Array.from(
      { length: PROGRESS_PAGE_SIZE - 1 },
      (_, index) => devsNumbered(index),
    );

    it("should read no row's show progress for a full page of shows that hide no season, on load or after a watch", async () => {
      serveRows([siloWatchedTo(4), ...FULL_PAGE_OF_OTHERS]);

      const requests = await captureRequests(async () => {
        const { container, waitForLateRequests } = await renderPage();
        await waitFor(() =>
          expect(rows(container)).toHaveLength(PROGRESS_PAGE_SIZE)
        );
        const silo = assertDefined(rows(container).at(0));
        const watch = await settledButton('Mark "Episode 5" as watched', silo);

        serveRows([siloWatchedTo(5), ...FULL_PAGE_OF_OTHERS]);
        await userEvent.click(watch);

        await settledButton('Mark "Episode 6" as watched', silo);
        await waitForLateRequests();
      }, { pathIncludes: '/shows/' });

      expect(requests).toEqual([]);
    });

    it('should read the show progress of a row whose show hides a season, and of no other row', async () => {
      serveSiloHidingSeasonTwo();
      serveRows([SILO_ROW, DEVS_ROW]);

      const requests = await captureRequests(async () => {
        const { container, waitForLateRequests } = await renderPage();
        await waitFor(() => expect(rows(container)).toHaveLength(2));
        await waitForLateRequests();
      }, { pathIncludes: '/shows/' });

      expect(requests).toEqual(['GET /shows/silo/progress/watched']);
    });
  });
});
