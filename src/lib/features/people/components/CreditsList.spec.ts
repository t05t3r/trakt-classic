import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import { closestHinted, readHint } from '#lib/components/tooltip/hint.svelte.ts';
import { toFavoritedInput } from '#lib/features/media-card/toFavoritedInput.ts';
import { toMediaCard } from '#lib/features/media-card/toMediaCard.ts';
import type { CreditSortBy } from '#lib/features/people/CREDIT_SORT.ts';
import type { CreditRow } from '#lib/features/people/stores/useCreditsList.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '#lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { MAX_DATE } from '#lib/utils/MAX_DATE.ts';
import { NOOP_FN } from '#lib/utils/NOOP_FN.ts';
import { MovieHereticMappedMock } from '#mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { ShowSiloMappedMock } from '#mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { DROPPED_AT } from '#mocks/data/users/DROPPED_AT.ts';
import { EarlyRatingsUserSettingsResponseMock } from '#mocks/data/users/response/EarlyRatingsUserSettingsResponseMock.ts';
import { serveUserSettings } from '#test/beds/auth/serveUserSettings.ts';
import { captionTag } from '#test/beds/badges/captionTag.ts';
import { queryCaptionTag } from '#test/beds/badges/queryCaptionTag.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { fakeLayouts } from '#test/beds/css/fakeLayouts.ts';
import { buttonNames } from '#test/beds/dom/buttonNames.ts';
import { pendingSpinnerOf } from '#test/beds/feedback/pendingSpinnerOf.ts';
import { emulateFocusVisible } from '#test/beds/focus/emulateFocusVisible.ts';
import { stubCutLine, stubOverflow } from '#test/beds/layout/stubOverflow.ts';
import { fadeCells } from '#test/beds/media/fadeCells.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { creditOf } from '#test/beds/people/creditOf.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { stubScrollIntoView } from '#test/beds/scroll/stubScrollIntoView.ts';
import { hoverOwnText } from '#test/beds/tooltip/hoverOwnText.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CreditsList from './CreditsList.svelte';

type RowFields = Parameters<typeof creditOf>[0] & Partial<Pick<CreditRow, 'isFaded' | 'droppedAt'>>;

const rowOf = ({ isFaded = false, droppedAt, ...fields }: RowFields): CreditRow => {
  const credit = creditOf(fields);

  return {
    ...credit,
    card: toMediaCard(toFavoritedInput({ item: credit.media })),
    isFaded,
    droppedAt,
  };
};

type RowsFields = { count: number; year: number; firstId: number };

const rowsOf = ({ count, year, firstId }: RowsFields): ReadonlyArray<CreditRow> =>
  Array.from({ length: count }, (_, index) =>
    rowOf({
      id: firstId + index,
      title: `Title ${firstId + index}`,
      year,
    }),
  );

// Three groups: the first step ends with the second, at 55 rows.
const LONG = [
  ...rowsOf({ count: 30, year: 2024, firstId: 1000 }),
  ...rowsOf({ count: 25, year: 2023, firstId: 2000 }),
  ...rowsOf({ count: 5, year: 2022, firstId: 3000 }),
];

// A dropped show the viewer rated 9, then a show not dropped.
const DROPPED_FIRST = [
  rowOf({ ...ShowSiloMappedMock, droppedAt: DROPPED_AT }),
  rowOf({ ...ShowSiloMappedMock, id: 2 }),
];

type ListProps = {
  status: SectionStatus<ReadonlyArray<CreditRow>>;
  sortBy?: CreditSortBy;
};

const renderList = ({ status, sortBy = 'released' }: ListProps) =>
  renderComponent(CreditsList, { props: { status, sortBy } });

const renderRows = (rows: ReadonlyArray<CreditRow>, sortBy?: CreditSortBy) =>
  renderList({ status: { kind: 'ready', data: rows }, sortBy });

const rowsShown = (container: HTMLElement) =>
  container.querySelectorAll<HTMLElement>('.trakt-credit-row');

const firstRow = (container: HTMLElement) => assertDefined(rowsShown(container).item(0));

const roleOf = (container: HTMLElement) => assertDefined(container.querySelector('.credit-role'));

const button = (name: string) => screen.queryByRole('button', { name });

// The list menu picks its form by the layout.
fakeLayouts({ desktop: WELL_KNOWN_MEDIA_QUERY.desktop })('desktop');

describe('component: CreditsList', () => {
  beforeEach(() => {
    stubClientRects();
  });

  describe('states', () => {
    it('should spin alone while it loads', () => {
      const { container } = renderList({ status: { kind: 'loading' } });

      expect(pendingSpinnerOf(container)).toBeInTheDocument();
      expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
      expect(rowsShown(container)).toHaveLength(0);
      expect(button('more')).toBeNull();
    });

    it('should offer a retry once it failed', async () => {
      const retry = vi.fn();
      renderList({ status: { kind: 'error', retry } });

      expect(screen.getByText("Couldn't load this section.")).toBeVisible();
      await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

      expect(retry).toHaveBeenCalledOnce();
    });

    it.each<{ status: ListProps['status']; hasMessage: boolean }>([
      { status: { kind: 'loading' }, hasMessage: true },
      { status: { kind: 'error', retry: NOOP_FN }, hasMessage: true },
      { status: { kind: 'empty' }, hasMessage: true },
      { status: { kind: 'ready', data: LONG }, hasMessage: false },
    ])(
      'should stand apart from the toolbar as a message while $status.kind: $hasMessage',
      ({ status, hasMessage }) => {
        const { container } = renderList({ status });

        expect(
          container
            .querySelector('.trakt-credits-list .trakt-status-frame')
            ?.classList.contains('has-margin'),
        ).toBe(hasMessage);
      },
    );

    it('should say when nothing matches the filters', () => {
      renderList({ status: { kind: 'empty' } });

      expect(screen.getByText('Nothing matches these filters.')).toBeVisible();
      expect(button('more')).toBeNull();
    });
  });

  describe('years', () => {
    it('should head each year with its number and its count under Released', () => {
      const { container } = renderRows([
        rowOf({ id: 1, year: undefined }),
        rowOf({ id: 2, year: 2024 }),
        rowOf({ id: 3, year: 2024 }),
      ]);
      const groups = [...container.querySelectorAll<HTMLElement>('.trakt-credit-year')];

      expect(
        screen.getAllByRole('heading', { level: 3 }).map(({ textContent }) => textContent?.trim()),
      ).toEqual(['TBA', '2024']);
      expect(groups.map((group) => group.querySelector('.year-count')?.textContent)).toEqual([
        '1 credit',
        '2 credits',
      ]);
      expect(groups.map((group) => rowsShown(group).length)).toEqual([1, 2]);
    });

    it("should take the period's colours, and none over TBA", () => {
      const { container } = renderRows([
        rowOf({ id: 1, year: undefined }),
        rowOf({ id: 2, year: 1968 }),
      ]);

      const colors = [...container.querySelectorAll<HTMLElement>('.trakt-credit-year')].map(
        ({ style }) => style.getPropertyValue('--period-color'),
      );
      expect(colors).toEqual(['', 'var(--person-color-period-red)']);
    });

    it('should show one list with no year under another sort', () => {
      const { container } = renderRows(
        [rowOf({ id: 1, year: 2024 }), rowOf({ id: 2, year: 2023 })],
        'title',
      );

      expect(screen.queryByRole('heading')).toBeNull();
      expect(screen.getAllByRole('list')).toHaveLength(1);
      expect(rowsShown(container)).toHaveLength(2);
    });
  });

  describe('steps', () => {
    it('should end a step with a year, and undo it by less', async () => {
      stubScrollIntoView();
      const { container } = renderRows(LONG);

      expect(rowsShown(container)).toHaveLength(55);
      expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(2);
      await userEvent.click(screen.getByRole('button', { name: 'more' }));
      expect(rowsShown(container)).toHaveLength(60);
      await userEvent.click(screen.getByRole('button', { name: 'less' }));

      expect(rowsShown(container)).toHaveLength(55);
    });

    it('should step a flat list by 50', () => {
      const { container } = renderRows(LONG, 'title');

      expect(rowsShown(container)).toHaveLength(50);
    });

    it('should hand the focus to less once more has shown the last row', async () => {
      renderRows(LONG);

      await userEvent.click(screen.getByRole('button', { name: 'more' }));

      expect(button('more')).toBeNull();
      expect(button('less')).toHaveFocus();
    });

    it('should keep the focus on more while a step is left', async () => {
      renderRows([
        ...LONG,
        ...rowsOf({ count: 50, year: 2021, firstId: 4000 }),
        ...rowsOf({ count: 50, year: 2020, firstId: 5000 }),
      ]);

      await userEvent.click(screen.getByRole('button', { name: 'more' }));

      expect(button('more')).toHaveFocus();
    });
  });

  describe('row', () => {
    it('should link its title, and its poster for the pointer alone', () => {
      const { container } = renderRows([rowOf({ id: 1, title: 'The Martian', year: 2015 })]);
      const row = firstRow(container);
      const title = within(row).getByRole('link', { name: 'The Martian' });
      const poster = row.querySelector('a[tabindex="-1"]');

      expect(within(row).getAllByRole('link')).toEqual([title]);
      expect(poster).toHaveAttribute('aria-hidden', 'true');
      expect(poster?.getAttribute('href')).toBe(title.getAttribute('href'));
      expect(within(row).getByText('2015')).toBeVisible();
    });

    it('should show the whole role in its line, and in a tooltip on its hover where the line is cut', async () => {
      stubOverflow();
      const { container } = renderRows([rowOf({ id: 1, jobs: ['Writer', 'Producer'] })]);
      const role = roleOf(container);

      expect(role).toHaveTextContent(/^Writer, Producer$/);
      expect(await hoverOwnText(role)).toBe('Writer, Producer');
    });

    it.each([
      '.trakt-credit-row',
      '.credit-poster img',
      '.credit-title',
      '.credit-tags .trakt-caption-tag',
    ])('should open no tooltip of a cut role over %s', (selector) => {
      stubOverflow();
      const { container } = renderRows([rowOf({ id: 1, jobs: ['Writer'] })]);
      const role = roleOf(container);

      expect(closestHinted(role)).toBe(role);
      expect(closestHinted(assertDefined(container.querySelector(selector)))).toBeNull();
    });

    it('should open no tooltip of a cut role on the focus of its title', async () => {
      stubOverflow();
      emulateFocusVisible();
      renderRows([rowOf({ id: 1, jobs: ['Writer'] })]);

      await userEvent.tab();
      await waitNegativeClaim();

      expect(screen.getByRole('link')).toHaveFocus();
      expect(document.querySelector('.trakt-tooltip')).toBeNull();
    });

    it('should show its whole title in a tooltip on its hover where the line is cut', async () => {
      stubCutLine();
      renderRows([rowOf({ id: 1, title: 'The Martian' })]);

      expect(await hoverOwnText(screen.getByRole('link'))).toBe('The Martian');
    });

    it('should open the tooltip of a cut title on its focus, and name its link once', async () => {
      stubCutLine();
      emulateFocusVisible();
      renderRows([rowOf({ id: 1, title: 'The Martian' })]);
      const title = screen.getByRole('link', { name: 'The Martian' });

      await userEvent.tab();

      expect(title).toHaveFocus();
      await waitFor(() =>
        expect(document.querySelector('.trakt-tooltip')).toHaveTextContent(/^The Martian$/),
      );
      expect(title).toHaveAccessibleDescription('');
    });

    it('should have no tooltip of a title that fits', () => {
      stubCutLine({ clientWidth: 600 });
      renderRows([rowOf({ id: 1, title: 'The Martian' })]);

      expect(readHint(screen.getByRole('link'))).toBeUndefined();
    });

    it('should close the tooltip as its role leaves', async () => {
      stubOverflow();
      const { container, rerender } = renderRows([rowOf({ id: 1, jobs: ['Writer'] })]);
      const role = roleOf(container);
      await hoverOwnText(role);
      const tooltip = document.querySelector('.trakt-tooltip');

      await rerender({
        status: { kind: 'ready', data: [rowOf({ id: 1 })] },
        sortBy: 'released',
      });

      await waitFor(() => expect(tooltip).not.toBeInTheDocument());
    });

    it('should have no tooltip of a role that fits', () => {
      stubOverflow({ clientHeight: 600 });
      const { container } = renderRows([rowOf({ id: 1, jobs: ['Writer'] })]);

      expect(readHint(roleOf(container))).toBeUndefined();
    });

    it('should leave out the year, the role and the tags it has no value for', () => {
      const { container } = renderRows(
        [rowOf({ id: 1, year: 2015, runtime: Number.NaN, votes: 0 })],
        'runtime',
      );
      const row = firstRow(container);

      expect(row.querySelector('.credit-role')).toBeNull();
      expect(row.querySelector('.trakt-outline-badge')).toBeNull();
      expect(captionTag('Movie')).toHaveAttribute('data-color', 'accent');
      expect(row.querySelectorAll('.trakt-caption-tag')).toHaveLength(1);
    });

    it('should tag a title with no year by its status', () => {
      const { container } = renderRows([rowOf({ id: 1, year: undefined })]);

      expect(firstRow(container).querySelector('.credit-year')).toBeNull();
      expect(
        [...firstRow(container).querySelectorAll('.trakt-caption-tag')].map((tag) =>
          tag.getAttribute('data-color'),
        ),
      ).toEqual(['accent', 'light']);
    });

    it("should tag a show's credit by its episodes", () => {
      const { container } = renderRows([rowOf({ id: 1, type: 'show', episodeCount: 36 })]);

      expect(captionTag('Show')).toBeVisible();
      expect(queryCaptionTag('Movie')).toBeNull();
      expect(firstRow(container).querySelector('.trakt-outline-badge')).toHaveTextContent(
        /^36 episodes$/,
      );
    });

    it.each([
      { sortBy: 'runtime', tags: ['2h 24m'] },
      { sortBy: 'votes', tags: ['56,175 votes'] },
      { sortBy: 'title', tags: [] },
      { sortBy: 'released', tags: [] },
    ] as const)('should tag $tags under $sortBy', ({ sortBy, tags }) => {
      const { container } = renderRows([rowOf({ id: 1, runtime: 144, votes: 56175 })], sortBy);

      expect(
        [...container.querySelectorAll('.trakt-outline-badge')].map(({ textContent }) =>
          textContent?.trim(),
        ),
      ).toEqual(tags);
    });

    it('should have no votes tag for a title with none', () => {
      const { container } = renderRows([rowOf({ id: 1, votes: 0 })], 'votes');

      expect(container.querySelector('.trakt-outline-badge')).toBeNull();
    });

    it('should offer the watched tick, the lists and the rating', async () => {
      const { container } = renderRows([
        rowOf({ id: 1, airDate: new Date('2015-10-02'), rating: 0.8 }),
      ]);
      const row = firstRow(container);

      expect(row.querySelector('.trakt-quick-actions')).toHaveAttribute('data-size', 'smaller');
      await waitFor(() =>
        expect(buttonNames(row)).toEqual([
          expect.stringMatching(/ as watched$/),
          expect.stringMatching(/ from lists$/),
          expect.stringMatching(/^80%/),
        ]),
      );
    });

    it('should show no rating for a title not rated', () => {
      const { container } = renderRows([rowOf({ id: 1, rating: undefined })]);

      expect(within(firstRow(container)).queryByRole('button', { name: /%/ })).toBeNull();
    });

    it('should show no rating for a title with no date, and 0% for a dated one rated 0', async () => {
      serveUserSettings(EarlyRatingsUserSettingsResponseMock);
      const dated = new Date('2099-10-02');
      const { container } = renderRows([
        rowOf({
          id: 1,
          airDate: MAX_DATE,
          effectiveReleaseDate: MAX_DATE,
          rating: 0,
        }),
        rowOf({
          id: 2,
          airDate: dated,
          effectiveReleaseDate: dated,
          rating: 0,
        }),
      ]);
      const [undatedRow, datedRow] = rowsShown(container);

      await waitFor(() => expect(buttonNames(datedRow).at(-1)).toMatch(/^0%/));
      expect(buttonNames(undatedRow)).toHaveLength(2);
    });

    it("should set the viewer's rating in the poster's small corner", async () => {
      renderRows([rowOf({ id: MovieHereticMappedMock.id })]);

      expect(await screen.findByRole('img', { name: 'Your rating: 10' })).toHaveAttribute(
        'data-size',
        'sm',
      );
    });

    it("should grey a dropped show's poster under its small drop badge, beside the viewer's rating", async () => {
      const { container } = renderRows(DROPPED_FIRST);
      const [dropped, other] = rowsShown(container);
      const badge = assertDefined(dropped?.querySelector<HTMLElement>('.trakt-dropped-badge'));

      expect(dropped).toHaveClass('is-dropped');
      expect(dropped?.querySelector('a[tabindex="-1"]')).toContainElement(badge);
      expect(badge).toHaveAttribute('data-size', 'sm');
      expect(badge.querySelector('[role="img"]')).toHaveAttribute(
        'aria-label',
        'Dropped on 1 Feb 2024 12:00',
      );
      expect(await screen.findByRole('img', { name: 'Your rating: 9' })).toBeVisible();
      expect(other).not.toHaveClass('is-dropped');
      expect(other?.querySelector('.trakt-dropped-badge')).toBeNull();
    });

    it('should say the drop date in the line of the title too, since a screen reader skips the poster', () => {
      const { container } = renderRows(DROPPED_FIRST);
      const dropDate = screen.getByText('Dropped on 1 Feb 2024 12:00');

      expect(firstRow(container).querySelector('.credit-line')).toContainElement(dropDate);
      expect(dropDate.closest('[aria-hidden="true"]')).toBeNull();
    });

    it('should leave out a drop date Trakt never gave', () => {
      const { container } = renderRows([rowOf({ id: 1, droppedAt: MAX_DATE })]);

      expect(firstRow(container)).not.toHaveClass('is-dropped');
      expect(container.querySelector('.trakt-dropped-badge')).toBeNull();
      expect(screen.queryByText(/^Dropped on/)).toBeNull();
    });

    it('should fade a faded row alone', () => {
      const { container } = renderRows([rowOf({ id: 1, isFaded: true }), rowOf({ id: 2 })]);

      expect(fadeCells(container).map(({ classList }) => classList.contains('is-faded'))).toEqual([
        true,
        false,
      ]);
    });
  });
});
