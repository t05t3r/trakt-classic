import { readHint } from '#lib/components/tooltip/hint.svelte.ts';
import type { ProgressListEntry } from '#lib/features/progress/ProgressReading.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { SILO_PROGRESS_URL } from '#mocks/data/shows/SILO_PROGRESS_URL.ts';
import { ShowSiloProgressMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloProgressMappedMock.ts';
import { ShowSiloProgressHiddenSeasonTwoResponseMock } from '#mocks/data/summary/shows/silo/response/ShowSiloProgressHiddenSeasonTwoResponseMock.ts';
import { DEVS_WATCHED_PROGRESS } from '#mocks/data/sync/DEVS_WATCHED_PROGRESS.ts';
import { SILO_WATCHED_PROGRESS } from '#mocks/data/sync/SILO_WATCHED_PROGRESS.ts';
import { TEN_HOURS_AFTER_DEVS_WATCH } from '#mocks/data/sync/TEN_HOURS_AFTER_DEVS_WATCH.ts';
import { DROPPED_AT } from '#mocks/data/users/DROPPED_AT.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { fixNow } from '#test/beds/date/fixNow.ts';
import { controlledBy } from '#test/beds/dom/controlledBy.ts';
import { follows } from '#test/beds/dom/follows.ts';
import { stubCutLine } from '#test/beds/layout/stubOverflow.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { openSeasons } from '#test/beds/progress/openSeasons.ts';
import { serveSiloProgress } from '#test/beds/progress/serveSiloProgress.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import { DROPPED_URL } from '#mocks/data/users/DROPPED_URL.ts';
import { HIDE_PROGRESS_URL } from '#mocks/data/users/HIDE_PROGRESS_URL.ts';
import { HiddenSeasonsResponseMock } from '#mocks/data/users/response/HiddenSeasonsResponseMock.ts';
import { hoverOwnText } from '#test/beds/tooltip/hoverOwnText.ts';
import { hoverTooltipLines } from '#test/beds/tooltip/hoverTooltipLines.ts';
import { tooltipOf } from '#test/beds/tooltip/tooltipOf.ts';
import { barRuns } from '#test/beds/progress/barRuns.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { controlViewport } from '#test/beds/viewport/controlViewport.ts';
import { waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ProgressRow from './ProgressRow.svelte';
import type { ProgressRowProps } from './ProgressRowProps.ts';

const viewport = controlViewport();

async function renderRowToUpdate(props: Partial<ProgressRowProps> = {}) {
  const { container, userLoaded, rerender } = renderComponent(ProgressRow, {
    props: { row: DEVS_WATCHED_PROGRESS, ...props },
  });
  await userLoaded;
  const row = assertDefined(container.querySelector<HTMLElement>('.trakt-progress-row'));

  return { row, rerender };
}

const renderRow = async (props: Partial<ProgressRowProps> = {}) =>
  (await renderRowToUpdate(props)).row;

// Silo's second season in the hidden seasons list, so a row of Silo reads its own progress once in view.
const listSiloHidingSeasonTwo = () =>
  servePaged({ url: HIDE_PROGRESS_URL, body: HiddenSeasonsResponseMock });

// The card sits in the row's own card column.
function rowCard(row: HTMLElement) {
  return assertDefined(row.querySelector<HTMLElement>('.row-card .trakt-fanart-card'));
}

// The mocks drop Devs, and a dropped show's status is never Watching or Caught Up.
const serveNoDropped = () => servePaged({ url: DROPPED_URL, body: [] });

// The row's card may name the show too.
const titleLink = (row: HTMLElement) =>
  within(assertDefined(row.querySelector<HTMLElement>('.row-title'))).getByRole('link');

describe('component: ProgressRow', () => {
  it("should link the show's poster and title to the show", async () => {
    const row = await renderRow();

    const poster = assertDefined(row.querySelector('.row-poster'));
    expect(poster).toHaveAttribute('href', '/shows/devs');
    expect(poster.querySelector('.trakt-lazy-image .image')).toHaveAttribute(
      'src',
      DEVS_WATCHED_PROGRESS.show.poster.url.thumb,
    );
    const title = assertDefined(row.querySelector<HTMLElement>('.row-title'));
    expect(within(title).getByRole('link', { name: 'Devs' })).toHaveAttribute(
      'href',
      '/shows/devs',
    );
  });

  it("should show the show's whole title in a tooltip where the line is cut", async () => {
    stubClientRects();
    stubCutLine();
    const row = await renderRow();

    expect(await hoverOwnText(titleLink(row))).toBe('Devs');
  });

  it("should have no tooltip of a show's title that fits", async () => {
    stubCutLine({ clientWidth: 600 });
    const row = await renderRow();

    expect(readHint(titleLink(row))).toBeUndefined();
  });

  it.each([
    { completed: 10, total: 18, percent: '55' },
    { completed: 3, total: 4, percent: '75' },
  ])(
    'should fill the bar to $completed of $total aired episodes, and print $percent%',
    async ({ completed, total, percent }) => {
      const row = await renderRow({
        row: {
          ...DEVS_WATCHED_PROGRESS,
          completed,
          total,
        },
      });

      const bar = within(row).getByRole('progressbar', {
        name: `${completed} of ${total} episodes watched`,
      });
      expect(bar).toHaveAttribute('data-size', 'lg');
      expect(bar).toHaveAttribute('aria-valuenow', percent);
      expect(row.querySelector('.percentage-bar-value')).toHaveTextContent(
        new RegExp(`^${percent}%$`),
      );
    },
  );

  it('should size the percentage box by 100%, out of its text', async () => {
    const row = await renderRow();

    const percentage = assertDefined(row.querySelector('.percentage-bar-value'));
    expect(percentage).toHaveAttribute('data-widest-percentage', '100%');
    expect(percentage).toHaveTextContent(/^62%$/);
  });

  it('should leave the bar empty at 0% for a show with no aired episode', async () => {
    const row = await renderRow({
      row: { ...DEVS_WATCHED_PROGRESS, total: 0, completed: 0 },
    });

    expect(within(row).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
    expect(row.querySelector('.percentage-bar-value')).toHaveTextContent(/^0%$/);
    expect(row.querySelector('.row-no-aired')).toHaveTextContent(/^No episodes have aired yet\.$/);
    expect(row.querySelector('.trakt-stat-row')).toBeNull();
  });

  // On a phone the status menu wraps to its own line, while the year stays beside the title.
  it('should keep the year with the title, apart from the status menu', async () => {
    serveNoDropped();
    const row = await renderRow();

    const title = assertDefined(row.querySelector<HTMLElement>('.row-title'));
    await within(title).findByRole('button', { name: 'Watching' });
    const name = assertDefined(title.querySelector<HTMLElement>('.row-name'));
    expect(within(name).getByRole('heading', { level: 3 })).toHaveAccessibleName('Devs');
    expect(name.querySelector('.row-year')).toHaveTextContent(/^2020$/);
    expect(within(name).queryByRole('button')).toBeNull();
  });

  it.each([
    { given: 'episodes left', completed: 5, status: 'Watching' },
    { given: 'every aired episode watched', completed: 8, status: 'Caught Up' },
  ])(
    "should give the show's status as $status in a menu beside its title, for $given",
    async ({ completed, status }) => {
      serveNoDropped();
      const row = await renderRow({
        row: {
          ...DEVS_WATCHED_PROGRESS,
          completed,
        },
      });

      const title = assertDefined(row.querySelector<HTMLElement>('.row-title'));
      expect(await within(title).findByRole('button', { name: status })).toHaveAttribute(
        'aria-haspopup',
        'menu',
      );
    },
  );

  describe('a row added for a show never started', () => {
    // Nothing watched of Silo, which the served progress lacks.
    const ADDED_ROW: ProgressListEntry = {
      ...SILO_WATCHED_PROGRESS,
      completed: 0,
      plays: 0,
      minutesWatched: 0,
      lastWatchedAt: null,
      nextEpisode: null,
      lastEpisode: null,
      isAdded: true,
    };

    it('should draw the show at 0%, with its own card and no last episode watched', async () => {
      const row = await renderRow({ row: ADDED_ROW });

      expect(within(row).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
      expect(row.querySelector('.trakt-stat-row')).toHaveTextContent(
        /^0 \/ 17 watched 0 plays 0m watched /,
      );
      expect(row.querySelector('.trakt-last-watched-pill')).toBeNull();
      expect(rowCard(row)).toHaveAttribute('data-type', 'show');
    });

    it.each([
      {
        name: 'an added row',
        menus: 'no status menu and no season menu',
        row: ADDED_ROW,
        statuses: 0,
        seasonMenus: 0,
      },
      {
        name: 'a served row',
        menus: 'its status menu and a menu per season',
        row: SILO_WATCHED_PROGRESS,
        statuses: 1,
        seasonMenus: 2,
      },
    ])('should give $name $menus', async ({ row: entry, statuses, seasonMenus }) => {
      const row = await renderRow({ row: entry });

      await openSeasons(row);

      expect(within(row).queryAllByRole('button', { name: 'Watching' })).toHaveLength(statuses);
      expect(within(row).queryAllByRole('button', { name: /^Season \d actions$/ })).toHaveLength(
        seasonMenus,
      );
    });
  });

  it("should line up the row's stats under its bar", async () => {
    const row = await renderRow();

    const stats = assertDefined(row.querySelector<HTMLElement>('.row-info .trakt-stat-row'));
    expect(stats.previousElementSibling).toHaveClass('row-bar');
    expect(stats).toHaveTextContent(
      /^5 \/ 8 watched 5 plays 4h 20m watched 2h 36m \(3 eps\) left$/,
    );
  });

  it('should draw the last episode watched on its own line under its stats, above its seasons', async () => {
    fixNow(TEN_HOURS_AFTER_DEVS_WATCH);
    const row = await renderRow();

    const pill = within(row).getByRole('link', { name: /^Last watched/ });
    expect(pill).toHaveTextContent(/^Last watched 1x05 "Episode 5" 10 hours ago$/);
    expect(pill.previousElementSibling).toHaveClass('trakt-stat-row');
    expect(pill.nextElementSibling).toHaveClass('trakt-seasons-controls');
  });

  it("should offer the show's seasons in a closed box, its toggle after the last episode watched", async () => {
    const row = await renderRow();

    const pill = within(row).getByRole('link', { name: /^Last watched/ });
    const toggle = within(row).getByRole('button', { name: 'Seasons' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(follows(pill, toggle)).toBe(true);
  });

  it("should lay its seasons' list out in the row, between its info and its card", async () => {
    const row = await renderRow();

    const toggle = within(row).getByRole('button', { name: 'Seasons' });
    const list = assertDefined(controlledBy(toggle));
    expect(list.parentElement).toBe(row);
    expect(list.previousElementSibling).toHaveClass('row-info');
    expect(list.nextElementSibling).toHaveClass('row-card');
  });

  it("should describe its Seasons toggle by the show's title", async () => {
    const row = await renderRow();

    expect(within(row).getByRole('button', { name: 'Seasons' })).toHaveAccessibleDescription(
      'Devs',
    );
  });

  it("should describe its status button by the show's title", async () => {
    serveNoDropped();
    const row = await renderRow();

    expect(within(row).getByRole('button', { name: 'Watching' })).toHaveAccessibleDescription(
      'Devs',
    );
  });

  it("should describe its seasons' retry by the show's title", async () => {
    failOnce(SILO_PROGRESS_URL);
    const row = await renderRow({ row: SILO_WATCHED_PROGRESS });

    await userEvent.click(within(row).getByRole('button', { name: 'Seasons' }));

    expect(await within(row).findByRole('button', { name: 'Retry' })).toHaveAccessibleDescription(
      'Silo',
    );
  });

  describe("the bar's segments", () => {
    const runsOf = (row: HTMLElement) =>
      barRuns(assertDefined(row.querySelector<HTMLElement>('.row-bar')));
    const fillsOf = (row: HTMLElement) => row.querySelectorAll('.row-bar .progress-fill');

    it("should draw the episodes' watched flags once its seasons box has read them", async () => {
      const row = await renderRow({ row: SILO_WATCHED_PROGRESS });

      await openSeasons(row);

      await waitFor(() =>
        expect(runsOf(row)).toEqual([
          { isFilled: true, length: '11' },
          { isFilled: false, length: '6' },
        ]),
      );
      expect(fillsOf(row)).toHaveLength(0);
      expect(
        within(row).getByRole('progressbar', {
          name: '11 of 17 episodes watched',
        }),
      ).toHaveAttribute('aria-valuenow', '64');
    });
  });

  describe("the bar's season regions", () => {
    const regionsOf = (row: HTMLElement) => [
      ...row.querySelectorAll<HTMLElement>('.row-bar .season-region'),
    ];

    it("should lay a region per season over the bar's flags, each with its season's tooltip", async () => {
      stubClientRects();
      const row = await renderRow({
        row: {
          ...SILO_WATCHED_PROGRESS,
          nextEpisode: ShowSiloProgressMappedMock.nextEpisode,
        },
      });

      await openSeasons(row);

      await waitFor(() => expect(regionsOf(row)).toHaveLength(2));
      const region = assertDefined(regionsOf(row).at(1));
      expect(await hoverTooltipLines(region)).toEqual([
        '14% watched',
        '1 / 7 eps — 1 play (46m)',
        'Last watched 27 Dec 2024',
      ]);
      expect(tooltipOf(region)).toHaveTextContent(/^Season 2 Up Next 2x02 /);
    });

    it("should dim the bar's ticks of every other season while one is hovered", async () => {
      const row = await renderRow({ row: SILO_WATCHED_PROGRESS });
      const dimmedOf = () =>
        [...row.querySelectorAll<HTMLElement>('.progress-run.is-dimmed')].map((run) =>
          run.style.getPropertyValue('--run-length'),
        );

      await openSeasons(row);
      await waitFor(() => expect(regionsOf(row)).toHaveLength(2));
      const [first, second] = regionsOf(row);

      await userEvent.hover(assertDefined(second));

      expect(dimmedOf()).toEqual(['10']);

      await userEvent.unhover(assertDefined(second));
      await userEvent.hover(assertDefined(first));

      expect(dimmedOf()).toEqual(['1', '6']);

      await userEvent.unhover(assertDefined(first));

      await waitFor(() => expect(dimmedOf()).toEqual([]));
    });

    it('should dim nothing once the regions leave while one is hovered', async () => {
      const { row, rerender } = await renderRowToUpdate({
        row: SILO_WATCHED_PROGRESS,
      });
      const hasHighlight = () => row.querySelector('.row-bar .has-highlight') !== null;
      await openSeasons(row);
      await waitFor(() => expect(regionsOf(row)).toHaveLength(2));
      await userEvent.hover(assertDefined(regionsOf(row).at(1)));
      expect(hasHighlight()).toBe(true);

      rerender({
        row: {
          ...SILO_WATCHED_PROGRESS,
          completed: SILO_WATCHED_PROGRESS.completed - 1,
        },
      });

      await waitFor(() => expect(regionsOf(row)).toEqual([]));
      expect(hasHighlight()).toBe(false);
    });
  });

  it("should draw its stats, last watch and card from the show's progress once in view, when it hides a season", async () => {
    fixNow(new Date('2025-01-02T12:00:00Z'));
    listSiloHidingSeasonTwo();
    serveSiloProgress({
      ...ShowSiloProgressHiddenSeasonTwoResponseMock,
      // Not the latest watch of the seasons it lists.
      last_watched_at: '2024-12-01T12:00:00.000Z',
    });
    // Its own read counts nothing aired and dates the show by the hidden season's watch.
    const row = await renderRow({
      row: {
        ...SILO_WATCHED_PROGRESS,
        total: 0,
        completed: 0,
        lastWatchedAt: new Date('2025-01-02T10:00:00Z'),
      },
    });

    viewport.enter(row);

    await waitFor(() => expect(rowCard(row)).toHaveAttribute('data-type', 'show'));
    expect(row.querySelector('.row-no-aired')).toBeNull();
    expect(row.querySelector('.trakt-stat-row')).not.toBeNull();
    expect(row.querySelector('.trakt-last-watched-pill')).toHaveTextContent(/ 6 days ago$/);
  });

  describe('the card', () => {
    it("should draw the show's next episode", async () => {
      const row = await renderRow();

      const card = rowCard(row);
      expect(card).toHaveAttribute('data-type', 'episode');
      expect(within(card).getByRole('heading', { level: 3 })).toHaveTextContent('1x06 Episode 6');
    });

    it('should draw the show itself when every aired episode is watched, even with an episode next', async () => {
      const row = await renderRow({
        row: {
          ...DEVS_WATCHED_PROGRESS,
          completed: DEVS_WATCHED_PROGRESS.total,
        },
      });

      expect(rowCard(row)).toHaveAttribute('data-type', 'show');
    });

    it('should draw the show itself when no episode is next', async () => {
      const row = await renderRow({
        row: { ...DEVS_WATCHED_PROGRESS, nextEpisode: null },
      });

      const card = rowCard(row);
      expect(card).toHaveAttribute('data-type', 'show');
      expect(within(card).getByRole('heading', { level: 3 })).toHaveTextContent('Devs');
    });
  });

  it.each([
    { isFaded: true, faded: true },
    { isFaded: false, faded: false },
    { isFaded: undefined, faded: false },
  ])('should fade the row when isFaded is $isFaded', async ({ isFaded, faded }) => {
    const row = await renderRow({ isFaded });

    expect(row.classList.contains('is-faded')).toBe(faded);
  });

  describe('a dropped row', () => {
    it('should show no badge and no greyscale for a row not dropped', async () => {
      const row = await renderRow();

      expect(row.querySelector('.row-poster .trakt-dropped-badge')).toBeNull();
      expect(row.classList.contains('is-dropped')).toBe(false);
    });

    it('should badge the poster with the date and time it was dropped', async () => {
      stubClientRects();
      const row = await renderRow({ droppedAt: DROPPED_AT });

      const poster = assertDefined(row.querySelector<HTMLElement>('.row-poster'));
      // The poster link is hidden from assistive tech, the badge with it.
      const badge = within(poster).getByRole('img', {
        name: 'Dropped on 1 Feb 2024 12:00',
        hidden: true,
      });
      await userEvent.hover(badge);
      await waitFor(() => expect(badge).toHaveAccessibleDescription('Dropped on 1 Feb 2024 12:00'));
    });

    it('should grey the poster out', async () => {
      const row = await renderRow({ droppedAt: DROPPED_AT });

      expect(row.classList.contains('is-dropped')).toBe(true);
    });

    it('should give the day it was dropped in its status', async () => {
      const row = await renderRow({ droppedAt: DROPPED_AT });
      const title = assertDefined(row.querySelector<HTMLElement>('.row-title'));

      expect(
        await within(title).findByRole('button', {
          name: 'Dropped 1 Feb 2024',
        }),
      ).toBeVisible();
    });

    it('should draw a complete dropped show with its badge, its status and the show card', async () => {
      const row = await renderRow({
        row: {
          ...DEVS_WATCHED_PROGRESS,
          completed: DEVS_WATCHED_PROGRESS.total,
          nextEpisode: null,
        },
        droppedAt: DROPPED_AT,
      });

      expect(row.querySelector('.row-poster .trakt-dropped-badge')).not.toBeNull();
      expect(within(row).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
      expect(row.querySelector('.trakt-stat-row')).not.toHaveTextContent(/left$/);
      expect(rowCard(row)).toHaveAttribute('data-type', 'show');
      expect(await within(row).findByRole('button', { name: 'Dropped 1 Feb 2024' })).toBeVisible();
    });
  });
});
