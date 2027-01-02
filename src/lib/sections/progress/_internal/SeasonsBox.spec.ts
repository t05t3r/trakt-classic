import { SILO_PROGRESS_URL } from '#mocks/data/shows/SILO_PROGRESS_URL.ts';
import { SILO_SEASONS_URL } from '#mocks/data/shows/SILO_SEASONS_URL.ts';
import { SILO_SEASON_TWO_EPISODES_URL } from '#mocks/data/shows/SILO_SEASON_TWO_EPISODES_URL.ts';
import { ShowSiloMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { ShowSiloProgressHiddenSeasonTwoResponseMock } from '#mocks/data/summary/shows/silo/response/ShowSiloProgressHiddenSeasonTwoResponseMock.ts';
import { ShowSiloSeasonTwoEpisodesResponseMock } from '#mocks/data/summary/shows/silo/response/ShowSiloSeasonTwoEpisodesResponseMock.ts';
import { ShowSiloProgressResponseMock } from '#mocks/data/summary/shows/silo/response/ShowSiloProgressResponseMock.ts';
import { HIDE_PROGRESS_URL } from '#mocks/data/users/HIDE_PROGRESS_URL.ts';
import { siloSeasonBody } from '#mocks/data/users/siloSeasonBody.ts';
import { UNHIDE_PROGRESS_URL } from '#mocks/data/users/UNHIDE_PROGRESS_URL.ts';
import { server } from '#mocks/server.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { time } from '#lib/utils/timing/time.ts';
import { waitForEnabled } from '#test/beds/buttons/waitForEnabled.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { answerDialog } from '#test/beds/dialogs/answerDialog.ts';
import { controlledBy } from '#test/beds/dom/controlledBy.ts';
import { follows } from '#test/beds/dom/follows.ts';
import { observeMutations } from '#test/beds/dom/observeMutations.ts';
import { pendingSpinnerOf } from '#test/beds/feedback/pendingSpinnerOf.ts';
import { pendingSpinnersOf } from '#test/beds/feedback/pendingSpinnersOf.ts';
import { glyphClasses } from '#test/beds/menus/glyphClasses.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { openSeasons } from '#test/beds/progress/openSeasons.ts';
import SeasonsBoxHost from '#test/beds/progress/SeasonsBoxHost.svelte';
import { serveSiloHidingSeasonTwo } from '#test/beds/progress/serveSiloHidingSeasonTwo.ts';
import { serveSiloProgress } from '#test/beds/progress/serveSiloProgress.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { ageLoadedData } from '#test/beds/query/ageLoadedData.ts';
import { useWaitForLateRequests } from '#test/beds/query/useWaitForLateRequests.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { requestsLanded } from '#test/beds/request/fetchWatch.ts';
import { holdPost } from '#test/beds/request/holdPost.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { notFound } from '#test/beds/request/notFound.ts';
import { recordBodies } from '#test/beds/request/recordBodies.ts';
import { bodyUnlocked } from '#test/beds/scroll-lock/bodyUnlocked.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';

// Every season hidden, so none is listed until the hidden seasons are shown and read.
const NO_VISIBLE_SEASON = {
  ...ShowSiloProgressHiddenSeasonTwoResponseMock,
  seasons: [],
};

async function renderBox() {
  const { container: box, userLoaded, rerender, hooks } = renderComponent(
    SeasonsBoxHost,
    { props: { show: ShowSiloMappedMock }, factory: useWaitForLateRequests },
  );
  await userLoaded;

  const toggle = within(box).getByRole('button', { name: 'Seasons' });

  return { box, toggle, rerender, waitForLateRequests: await hooks };
}

const seasonLinks = (box: HTMLElement) =>
  within(box).queryAllByRole('link').map((link) => link.textContent?.trim());

async function pressSeasonMenu(
  { box, season, item }: { box: HTMLElement; season: number; item: string },
) {
  await userEvent.click(
    await waitForEnabled(
      await within(box).findByRole('button', {
        name: `Season ${season} actions`,
      }),
    ),
  );
  await userEvent.click(await screen.findByRole('menuitem', { name: item }));
}

async function openSeasonOne(box: HTMLElement) {
  await userEvent.click(within(box).getByRole('button', { name: 'Seasons' }));
  await within(box).findByRole('link', { name: 'Season 1' });
}

const findHiddenToggle = (box: HTMLElement) =>
  within(box).findByRole('button', { name: '1 hidden season' });

// Opens the box on Season 1, the hidden season counted but not yet shown.
async function openBesideHiddenSeason(box: HTMLElement) {
  await openSeasonOne(box);

  return findHiddenToggle(box);
}

async function openWithHiddenSeasons(box: HTMLElement) {
  const hidden = await openBesideHiddenSeason(box);
  await userEvent.click(hidden);
  await within(box).findByRole('link', { name: 'Season 2' });

  return hidden;
}

// Opens the box over a failed seasons read, the hidden seasons not yet shown.
async function openFailedSeasons() {
  serveSiloHidingSeasonTwo();
  failOnce(SILO_SEASONS_URL);
  const { box, toggle, waitForLateRequests } = await renderBox();
  await userEvent.click(toggle);
  const hidden = await findHiddenToggle(box);
  await within(box).findByRole('alert');

  return { box, hidden, waitForLateRequests };
}

// Shows the hidden seasons over a failed seasons read, their own read failing too.
async function failBothReads() {
  const { box, hidden, waitForLateRequests } = await openFailedSeasons();
  failOnce(SILO_PROGRESS_URL);
  await userEvent.click(hidden);
  await waitForLateRequests();

  return box;
}

async function expectFocusHeld(element: HTMLElement) {
  await waitFor(() => expect(element).toHaveFocus());
  await waitNegativeClaim();
  expect(element).toHaveFocus();
}

const seasonToggle = (box: HTMLElement, season: number) =>
  within(box).getByRole('button', { name: `Episodes of season ${season}` });

// Unhides the last hidden season, Season 2, landing while the box is closed, and reopens it with the read that follows held.
async function unhideBeforeTheRead() {
  serveSiloHidingSeasonTwo();
  const unhide = holdPost(UNHIDE_PROGRESS_URL, 200);
  const { box, toggle, waitForLateRequests } = await renderBox();
  await openWithHiddenSeasons(box);
  serveSiloProgress(ShowSiloProgressResponseMock);
  await pressSeasonMenu({ box, season: 2, item: 'Unhide Season 2' });
  await unhide.requested;
  await bodyUnlocked();
  await userEvent.click(toggle);
  unhide.release();
  await requestsLanded();
  const read = holdRequest({ method: 'get', url: SILO_PROGRESS_URL });
  await userEvent.click(toggle);

  return { box, read, waitForLateRequests };
}

describe('component: SeasonsBox', () => {
  beforeEach(() => {
    stubClientRects();
  });

  it('should read no season before it opens', async () => {
    const requests = await captureRequests(async () => {
      const { box, toggle, waitForLateRequests } = await renderBox();
      await waitForLateRequests();

      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      expect(seasonLinks(box)).toEqual([]);
    }, { pathIncludes: '/shows/silo' });

    expect(requests).toEqual([]);
  });

  it("should read the show's progress and seasons on its first open, then list a row per season", async () => {
    const { box, toggle } = await renderBox();

    const requests = await captureRequests(async () => {
      await openSeasons(box);
    }, { pathIncludes: '/shows/silo' });

    expect(requests.toSorted()).toEqual([
      'GET /shows/silo/progress/watched',
      'GET /shows/silo/seasons',
    ]);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(seasonLinks(box)).toEqual(['Season 1', 'Season 2']);
  });

  it("should read no season's episodes on its own", async () => {
    const { box, waitForLateRequests } = await renderBox();

    const requests = await captureRequests(async () => {
      await openSeasons(box);
      await waitForLateRequests();
    }, { pathIncludes: '/shows/silo/seasons/' });

    expect(requests).toEqual([]);
  });

  it('should close its rows on a second press', async () => {
    const { box, toggle } = await renderBox();
    await openSeasons(box);

    await userEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(seasonLinks(box)).toEqual([]);
  });

  it('should read busy while the progress loads', async () => {
    const progress = holdRequest({ method: 'get', url: SILO_PROGRESS_URL });
    const { box, toggle } = await renderBox();

    await userEvent.click(toggle);
    await progress.requested;

    const list = assertDefined(box.querySelector('.trakt-status-frame'));
    expect(list).toHaveAttribute('aria-busy', 'true');
    expect(pendingSpinnerOf(list)).not.toBeNull();

    progress.release();

    await within(box).findByRole('link', { name: 'Season 2' });
    expect(list).toHaveAttribute('aria-busy', 'false');
  });

  it.each([
    ['progress', SILO_PROGRESS_URL],
    ['seasons', SILO_SEASONS_URL],
  ])(
    'should offer a retry when the %s read fails, then list the seasons',
    async (_, url) => {
      failOnce(url);
      const { box, toggle } = await renderBox();

      await userEvent.click(toggle);
      await userEvent.click(
        await within(box).findByRole('button', { name: 'Retry' }),
      );

      await waitFor(() =>
        expect(seasonLinks(box)).toEqual(['Season 1', 'Season 2'])
      );
    },
  );

  it('should say so when the progress lists no season', async () => {
    serveSiloProgress({ ...ShowSiloProgressResponseMock, seasons: [] });
    const { box, toggle } = await renderBox();

    await userEvent.click(toggle);

    expect(await within(box).findByText('No seasons.')).toBeVisible();
  });

  it('should offer its one toggle', async () => {
    const { box } = await renderBox();

    expect(within(box).getAllByRole('button')).toHaveLength(1);
  });

  it('should be described by the row, and control the seasons list', async () => {
    const { container, userLoaded } = renderComponent(SeasonsBoxHost, {
      props: { show: ShowSiloMappedMock, describedBy: 'row-title' },
    });
    await userLoaded;
    const toggle = within(container).getByRole('button', { name: 'Seasons' });

    expect(toggle).toHaveAttribute('aria-describedby', 'row-title');
    expect(controlledBy(toggle)).toHaveClass('trakt-seasons-list');
  });

  it('should mark its list open only while open, the state its phone gap turns on', async () => {
    const { toggle } = await renderBox();
    const list = assertDefined(controlledBy(toggle));
    const closed = list.classList.contains('is-open');

    await userEvent.click(toggle);

    expect([closed, list.classList.contains('is-open')]).toEqual([false, true]);
  });

  describe("a season's toggle", () => {
    it("should list that season's episodes alone, reading only that season", async () => {
      const { box } = await renderBox();
      await openSeasons(box);

      const requests = await captureRequests(async () => {
        await userEvent.click(seasonToggle(box, 2));
        await within(box).findByRole('link', { name: '2x07 The Flamekeepers' });
      }, { pathIncludes: '/shows/silo/seasons/' });

      expect(requests).toEqual(['GET /shows/silo/seasons/2']);
      const episodes = assertDefined(controlledBy(seasonToggle(box, 2)));
      // Seven aired, then the three the season lists past them.
      expect(within(episodes).getAllByRole('link')).toHaveLength(10);
      expect(within(box).queryByRole('link', { name: /^1x01/ })).toBeNull();
    });

    it('should name a square by its sxe and state until the titles land', async () => {
      const episodes = holdRequest({
        method: 'get',
        url: SILO_SEASON_TWO_EPISODES_URL,
      });
      const { box } = await renderBox();
      await openSeasons(box);

      await userEvent.click(seasonToggle(box, 2));
      await episodes.requested;

      const square = await within(box).findByRole('link', {
        name: '2x02, Up Next',
      });

      episodes.release();

      await waitFor(() =>
        expect(square).toHaveAccessibleName("2x02 Holston's Pick, Up Next")
      );
    });

    it('should offer no watch toggle on an episode', async () => {
      const { box } = await renderBox();
      await openSeasons(box);

      await userEvent.click(seasonToggle(box, 2));
      await within(box).findByRole('link', { name: '2x07 The Flamekeepers' });

      expect(
        within(box).queryByRole('button', { name: /^Mark "2x/ }),
      ).toBeNull();
    });

    it('should offer neither toggle on a season with no aired episode', async () => {
      server.use(
        http.get(
          `http://localhost/shows/${ShowSiloMappedMock.slug}/seasons/3`,
          () =>
            HttpResponse.json([
              {
                ...assertDefined(ShowSiloSeasonTwoEpisodesResponseMock.at(0)),
                season: 3,
                title: 'TBA',
              },
            ]),
        ),
      );
      serveSiloProgress({
        ...ShowSiloProgressResponseMock,
        seasons: [
          ...ShowSiloProgressResponseMock.seasons,
          {
            ...assertDefined(ShowSiloProgressResponseMock.seasons.at(1)),
            number: 3,
            aired: 0,
            completed: 0,
            episodes: [],
          },
        ],
      });
      const { box } = await renderBox();
      await openSeasons(box);

      const unaired = assertDefined(
        within(box).getByRole('link', { name: 'Season 3' }).parentElement,
      );
      // Its menu stays, since a season not yet aired can be hidden.
      expect(
        within(unaired).getAllByRole('button').map((button) =>
          button.getAttribute('aria-label')
        ),
      ).toEqual(['Season 3 actions']);
      expect(seasonToggle(box, 2)).toBeVisible();
      // With no toggle, its announced episodes show from the start.
      expect(
        await within(box).findByRole('link', {
          name: '3x01 TBA, Airs 5 May 2023',
        }),
      )
        .toHaveAttribute('data-state', 'announced');
    });

    it('should collapse its episodes on a second press', async () => {
      const { box } = await renderBox();
      await openSeasons(box);
      await userEvent.click(seasonToggle(box, 2));
      await within(box).findByRole('link', { name: '2x07 The Flamekeepers' });

      await userEvent.click(seasonToggle(box, 2));

      expect(seasonToggle(box, 2)).toHaveAttribute('aria-expanded', 'false');
      expect(within(box).queryByRole('link', { name: /^2x07/ })).toBeNull();
    });
  });

  describe('hidden seasons', () => {
    it('should offer no hidden seasons toggle while none is hidden', async () => {
      const { box } = await renderBox();

      await openSeasons(box);

      expect(within(box).queryByRole('button', { name: /hidden season/ }))
        .toBeNull();
    });

    it('should count them after its toggle once the progress is read', async () => {
      serveSiloHidingSeasonTwo();
      const { box, toggle } = await renderBox();

      const hidden = await openBesideHiddenSeason(box);

      expect(toggle.nextElementSibling).toBe(hidden);
      expect(hidden).toHaveAttribute('aria-pressed', 'false');
      expect(glyphClasses(hidden)).toEqual([
        expect.stringContaining('tabler-icon-ban'),
      ]);
    });

    it('should open the box with them from a press while it is closed', async () => {
      serveSiloHidingSeasonTwo();
      const { box, toggle } = await renderBox();
      const hidden = await openBesideHiddenSeason(box);
      await userEvent.click(toggle);

      await userEvent.click(hidden);

      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      expect(await within(box).findByRole('link', { name: 'Season 2' }))
        .toBeVisible();
    });

    it('should take a season out of the list and count it while its hide from its menu is in flight', async () => {
      const write = holdPost(HIDE_PROGRESS_URL);
      const { box } = await renderBox();
      await openSeasons(box);

      await pressSeasonMenu({ box, season: 1, item: 'Hide Season 1' });
      await write.requested;

      expect(write.bodies).toEqual([siloSeasonBody(1)]);
      expect(seasonLinks(box)).toEqual(['Season 2']);
      expect(within(box).getByRole('button', { name: '1 hidden season' }))
        .toBeVisible();
      write.release();
    });

    it('should move focus to the hidden seasons toggle when a hide takes its row out of the list', async () => {
      const write = holdPost(HIDE_PROGRESS_URL);
      const { box } = await renderBox();
      await openSeasons(box);

      await pressSeasonMenu({ box, season: 1, item: 'Hide Season 1' });
      await write.requested;

      const hiddenToggle = within(box).getByRole('button', {
        name: '1 hidden season',
      });
      await expectFocusHeld(hiddenToggle);
      write.release();
    });

    it("should return focus to a season's menu when its hide keeps the row listed", async () => {
      serveSiloHidingSeasonTwo();
      const write = holdPost(HIDE_PROGRESS_URL);
      const { box } = await renderBox();
      await openWithHiddenSeasons(box);
      const menu = await waitForEnabled(
        await within(box).findByRole('button', { name: 'Season 1 actions' }),
      );

      await userEvent.click(menu);
      await userEvent.click(
        await screen.findByRole('menuitem', { name: 'Hide Season 1' }),
      );
      await answerDialog('Hide the whole show?', 'Yes, hide it!');
      await write.requested;

      await waitFor(() =>
        expect(within(box).getByRole('button', { name: 'Season 1 actions' }))
          .toHaveFocus()
      );
      write.release();
    });

    it('should return focus to the menu when the hide of the last visible season is declined', async () => {
      serveSiloHidingSeasonTwo();
      const { box } = await renderBox();
      await openSeasonOne(box);
      await pressSeasonMenu({ box, season: 1, item: 'Hide Season 1' });

      await answerDialog('Hide the whole show?', 'No');

      const menu = within(box).getByRole('button', {
        name: 'Season 1 actions',
      });
      await expectFocusHeld(menu);
      expect(seasonLinks(box)).toEqual(['Season 1']);
    });

    it('should still hide the last visible season when its row leaves before the answer', async () => {
      serveSiloHidingSeasonTwo();
      const bodies = recordBodies(HIDE_PROGRESS_URL, { status: 201 });
      const { box, rerender } = await renderBox();
      await openSeasonOne(box);
      await pressSeasonMenu({ box, season: 1, item: 'Hide Season 1' });
      await screen.findByRole('dialog', { name: 'Hide the whole show?' });

      await rerender({ show: ShowSiloMappedMock, isMounted: false });
      await answerDialog('Hide the whole show?', 'Yes, hide it!');

      await waitFor(() => expect(bodies).toEqual([siloSeasonBody(1)]));
    });

    it('should move focus to the hidden seasons toggle when a confirmed hide takes the last row out', async () => {
      serveSiloHidingSeasonTwo();
      const write = holdPost(HIDE_PROGRESS_URL);
      const { box } = await renderBox();
      await openSeasonOne(box);
      await pressSeasonMenu({ box, season: 1, item: 'Hide Season 1' });

      await answerDialog('Hide the whole show?', 'Yes, hide it!');
      await write.requested;

      const hiddenToggle = within(box).getByRole('button', {
        name: '2 hidden seasons',
      });
      await expectFocusHeld(hiddenToggle);
      write.release();
    });

    it('should leave focus on the menu when a hide leaves its own season listed', async () => {
      const write = holdPost(HIDE_PROGRESS_URL);
      const { box } = await renderBox();
      await openSeasons(box);

      await pressSeasonMenu({
        box,
        season: 1,
        item: 'Hide every season after Season 1',
      });
      await write.requested;

      const menu = within(box).getByRole('button', {
        name: 'Season 1 actions',
      });
      await expectFocusHeld(menu);
      write.release();
    });

    it('should move focus to its toggle when a first hide fails', async () => {
      const write = holdPost(HIDE_PROGRESS_URL, 500);
      const { box, toggle } = await renderBox();
      await openSeasons(box);
      await pressSeasonMenu({ box, season: 1, item: 'Hide Season 1' });
      await waitFor(() =>
        expect(within(box).getByRole('button', { name: '1 hidden season' }))
          .toHaveFocus()
      );

      write.release();

      await waitFor(() => expect(toggle).toHaveFocus());
      expect(seasonLinks(box)).toEqual(['Season 1', 'Season 2']);
      expect(within(box).queryByRole('button', { name: /hidden season/ }))
        .toBeNull();
    });

    it('should offer to retry hidden seasons that fail to load', async () => {
      serveSiloHidingSeasonTwo();
      const { box, waitForLateRequests } = await renderBox();
      const hidden = await openBesideHiddenSeason(box);
      failOnce(SILO_PROGRESS_URL);

      await userEvent.click(hidden);
      await waitForLateRequests();

      expect(within(box).getAllByRole('button', { name: 'Retry' }))
        .toHaveLength(1);
      await userEvent.click(within(box).getByRole('button', { name: 'Retry' }));
      expect(await within(box).findByRole('link', { name: 'Season 2' }))
        .toBeVisible();
    });

    it('should set the wait and the failure of the hidden seasons apart from the seasons above, and no loaded read', async () => {
      serveSiloHidingSeasonTwo();
      const { box, waitForLateRequests } = await renderBox();
      const hidden = await openBesideHiddenSeason(box);
      const read = holdRequest({
        method: 'get',
        url: SILO_PROGRESS_URL,
        answer: notFound,
      });
      const apart = () => box.querySelector('.is-apart');

      await userEvent.click(hidden);
      await read.requested;
      expect(assertDefined(apart()).contains(pendingSpinnerOf(box))).toBe(true);
      read.release();
      const retry = await within(box).findByRole('button', { name: 'Retry' });
      expect(apart()).toContainElement(retry);

      serveSiloProgress(ShowSiloProgressResponseMock);
      await userEvent.click(retry);
      await within(box).findByRole('link', { name: 'Season 2' });
      await waitForLateRequests();
      expect(apart()).toBeNull();
    });

    it('should leave the wait of the hidden seasons at the edge while no season is listed above it', async () => {
      serveSiloProgress(NO_VISIBLE_SEASON);
      const { box, toggle } = await renderBox();
      await userEvent.click(toggle);
      const hidden = await findHiddenToggle(box);
      const read = holdRequest({ method: 'get', url: SILO_PROGRESS_URL });

      await userEvent.click(hidden);
      await read.requested;

      expect(pendingSpinnersOf(box)).toHaveLength(1);
      expect(box.querySelector('.is-apart')).toBeNull();
      read.release();
    });

    it('should offer one retry when the seasons fail while the hidden seasons are shown', async () => {
      const { box, hidden, waitForLateRequests } = await openFailedSeasons();

      await userEvent.click(hidden);
      await waitForLateRequests();

      expect(within(box).getAllByRole('button', { name: 'Retry' }))
        .toHaveLength(1);
    });

    it('should keep the failure of the seasons, with no spinner, while the hidden seasons load', async () => {
      const { box, hidden } = await openFailedSeasons();
      const read = holdRequest({ method: 'get', url: SILO_PROGRESS_URL });

      await userEvent.click(hidden);
      await read.requested;

      expect(within(box).getAllByRole('alert')).toHaveLength(1);
      expect(pendingSpinnersOf(box)).toHaveLength(0);
      read.release();
    });

    it("should announce one failure when, with no season listed, the hidden seasons fail while the seasons' ids load and those fail after", async () => {
      serveSiloProgress(NO_VISIBLE_SEASON);
      const seasons = holdRequest({
        method: 'get',
        url: SILO_SEASONS_URL,
        answer: notFound,
      });
      const { box, toggle, waitForLateRequests } = await renderBox();
      await userEvent.click(toggle);
      const hidden = await findHiddenToggle(box);
      failOnce(SILO_PROGRESS_URL);
      const alerts = new Set<HTMLElement>();
      observeMutations(() =>
        within(box).queryAllByRole('alert').forEach((alert) =>
          alerts.add(alert)
        )
      );

      await userEvent.click(hidden);
      const alert = await within(box).findByRole('alert');
      await seasons.requested;
      seasons.release();
      await waitForLateRequests();

      expect([...alerts]).toEqual([alert]);
      expect(within(box).getByRole('alert')).toBe(alert);
    });

    it('should keep the failure of the hidden seasons under the listed ones once the seasons that loaded beside it arrive', async () => {
      serveSiloHidingSeasonTwo();
      const seasons = holdRequest({ method: 'get', url: SILO_SEASONS_URL });
      const { box, waitForLateRequests } = await renderBox();
      const hidden = await openBesideHiddenSeason(box);
      failOnce(SILO_PROGRESS_URL);
      await userEvent.click(hidden);
      await within(box).findByRole('alert');

      seasons.release();
      await waitForLateRequests();

      expect(seasonLinks(box)).toEqual(['Season 1']);
      const alert = within(box).getByRole('alert');
      expect(box.querySelector('.is-apart')).toContainElement(alert);
      expect(
        follows(within(box).getByRole('link', { name: 'Season 1' }), alert),
      )
        .toBe(true);
    });

    it('should say once that the seasons and the hidden seasons failed, then read both again from one retry', async () => {
      const box = await failBothReads();

      expect(within(box).getAllByText("Couldn't load this section."))
        .toHaveLength(1);
      const retry = within(box).getByRole('button', { name: 'Retry' });

      await userEvent.click(retry);

      await waitFor(() =>
        expect(seasonLinks(box)).toEqual(['Season 1', 'Season 2'])
      );
      expect(within(box).queryByRole('button', { name: 'Retry' })).toBeNull();
    });

    it('should show one spinner while the seasons and the hidden seasons load again together', async () => {
      const box = await failBothReads();
      const seasons = holdRequest({ method: 'get', url: SILO_SEASONS_URL });
      const progress = holdRequest({ method: 'get', url: SILO_PROGRESS_URL });

      await userEvent.click(within(box).getByRole('button', { name: 'Retry' }));
      await Promise.all([seasons.requested, progress.requested]);

      expect(pendingSpinnersOf(box)).toHaveLength(1);
    });

    it('should keep the last hidden season listed, its menu focused, while its unhide is in flight', async () => {
      serveSiloHidingSeasonTwo();
      const write = holdPost(UNHIDE_PROGRESS_URL, 200);
      const { box, waitForLateRequests } = await renderBox();
      await openWithHiddenSeasons(box);

      await pressSeasonMenu({ box, season: 2, item: 'Unhide Season 2' });
      await write.requested;

      const menu = within(box).getByRole('button', {
        name: 'Season 2 actions',
      });
      await waitFor(() => expect(menu).toHaveFocus());
      expect(seasonLinks(box)).toEqual(['Season 1', 'Season 2']);
      expect(
        within(box).getByRole('link', { name: 'Season 2' })
          .closest('.trakt-season-row'),
      ).not.toHaveClass('is-hidden');

      serveSiloProgress(ShowSiloProgressResponseMock);
      write.release();
      await waitForEnabled(menu);
      await waitForLateRequests();
      expect(seasonLinks(box)).toEqual(['Season 1', 'Season 2']);
      expect(menu).toHaveFocus();
    });

    it('should bring its toggle back unpressed, the newly hidden season left out, once the last hidden season left', async () => {
      serveSiloHidingSeasonTwo();
      recordBodies(UNHIDE_PROGRESS_URL);
      const write = holdPost(HIDE_PROGRESS_URL);
      const { box } = await renderBox();
      await openWithHiddenSeasons(box);
      serveSiloProgress(ShowSiloProgressResponseMock);
      await pressSeasonMenu({ box, season: 2, item: 'Unhide Season 2' });
      await waitFor(() =>
        expect(within(box).queryByRole('button', { name: /hidden season/ }))
          .toBeNull()
      );

      await pressSeasonMenu({ box, season: 1, item: 'Hide Season 1' });
      await write.requested;

      expect(within(box).getByRole('button', { name: '1 hidden season' }))
        .toHaveAttribute('aria-pressed', 'false');
      expect(seasonLinks(box)).toEqual(['Season 2']);
      write.release();
    });

    it('should bring its toggle back unpressed, the unhidden season still listed, when a hide comes before the read that follows the last unhide', async () => {
      const { box, read, waitForLateRequests } = await unhideBeforeTheRead();
      const write = holdPost(HIDE_PROGRESS_URL);

      await pressSeasonMenu({ box, season: 1, item: 'Hide Season 1' });
      await answerDialog('Hide the whole show?', 'Yes, hide it!');
      await write.requested;

      const hiddenToggle = within(box).getByRole('button', {
        name: '1 hidden season',
      });
      expect(hiddenToggle).toHaveAttribute('aria-pressed', 'false');
      expect(seasonLinks(box)).toEqual(['Season 2']);
      expect(within(box).queryByText('No seasons.')).toBeNull();
      const link = within(box).getByRole('link', { name: 'Season 2' });
      read.release();
      await waitForLateRequests();
      // The same link: its row never left the list as the read moved it to its visible place.
      expect(within(box).getByRole('link', { name: 'Season 2' })).toBe(link);
      expect(seasonLinks(box)).toEqual(['Season 2']);
      expect(hiddenToggle).toHaveAttribute('aria-pressed', 'false');
      write.release();
    });

    it('should keep the unhidden season listed when the hide that comes before the read that follows the last unhide is declined', async () => {
      const { box, read } = await unhideBeforeTheRead();

      await pressSeasonMenu({ box, season: 1, item: 'Hide Season 1' });
      await answerDialog('Hide the whole show?', 'No');

      expect(seasonLinks(box)).toEqual(['Season 1', 'Season 2']);
      expect(within(box).queryByRole('button', { name: /hidden season/ }))
        .toBeNull();
      read.release();
    });

    it('should leave its toggle pressed and the rows as they were when the hide of the last visible season is declined', async () => {
      serveSiloHidingSeasonTwo();
      const { box } = await renderBox();
      const hidden = await openWithHiddenSeasons(box);

      await pressSeasonMenu({ box, season: 1, item: 'Hide Season 1' });
      await answerDialog('Hide the whole show?', 'No');

      expect(hidden).toHaveAttribute('aria-pressed', 'true');
      expect(seasonLinks(box)).toEqual(['Season 1', 'Season 2']);
    });

    it('should bring its toggle back pressed, the season listed and its menu focused, when the unhide of the last hidden season fails', async () => {
      serveSiloHidingSeasonTwo();
      const write = holdPost(UNHIDE_PROGRESS_URL, 500);
      const { box } = await renderBox();
      await openWithHiddenSeasons(box);
      await pressSeasonMenu({ box, season: 2, item: 'Unhide Season 2' });
      await write.requested;
      const menu = within(box).getByRole('button', {
        name: 'Season 2 actions',
      });
      await waitFor(() => expect(menu).toHaveFocus());

      write.release();

      expect(await findHiddenToggle(box)).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      expect(seasonLinks(box)).toEqual(['Season 1', 'Season 2']);
      expect(
        within(box).getByRole('link', { name: 'Season 2' })
          .closest('.trakt-season-row'),
      ).toHaveClass('is-hidden');
      await waitForEnabled(menu);
      expect(menu).toHaveFocus();
    });

    it('should bring its toggle back unpressed when a later read finds a season hidden after the last one was unhidden', async () => {
      serveSiloHidingSeasonTwo();
      recordBodies(UNHIDE_PROGRESS_URL);
      const { box, toggle } = await renderBox();
      await openWithHiddenSeasons(box);
      serveSiloProgress(ShowSiloProgressResponseMock);
      await pressSeasonMenu({ box, season: 2, item: 'Unhide Season 2' });
      await waitForEnabled(
        within(box).getByRole('button', { name: 'Season 2 actions' }),
      );
      expect(within(box).queryByRole('button', { name: /hidden season/ }))
        .toBeNull();
      await bodyUnlocked();
      await userEvent.click(toggle);
      serveSiloProgress(ShowSiloProgressHiddenSeasonTwoResponseMock);
      ageLoadedData(time.hours(4));

      await userEvent.click(toggle);

      expect(await findHiddenToggle(box)).toHaveAttribute(
        'aria-pressed',
        'false',
      );
      expect(seasonLinks(box)).toEqual(['Season 1']);
    });

    it('should unhide a hidden season from its menu', async () => {
      serveSiloHidingSeasonTwo();
      const bodies = recordBodies(UNHIDE_PROGRESS_URL);
      const { box } = await renderBox();
      await openWithHiddenSeasons(box);

      await pressSeasonMenu({ box, season: 2, item: 'Unhide Season 2' });

      await waitFor(() => expect(bodies).toEqual([siloSeasonBody(2)]));
    });
  });
});
