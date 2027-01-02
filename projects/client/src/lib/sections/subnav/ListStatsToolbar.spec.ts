import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { settledButton } from '$test/beds/buttons/settledButton.ts';
import { controlledBy } from '$test/beds/dom/controlledBy.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { expectEyeKeepsPanelOpen } from '$test/beds/subnav/expectEyeKeepsPanelOpen.ts';
import { isGearDotted } from '$test/beds/subnav/isGearDotted.ts';
import { isTriggerChanged } from '$test/beds/subnav/isTriggerChanged.ts';
import { countStat } from '$test/beds/stats/countStat.ts';
import { countStatLabels } from '$test/beds/stats/countStatLabels.ts';
import { queryCountStat } from '$test/beds/stats/queryCountStat.ts';
import { goto } from '$app/navigation';
import { LIST_TYPES } from '$lib/features/lists/LIST_TYPES.ts';
import { useListParams } from '$lib/features/lists/stores/useListParams.ts';
import type { ResolvedPathname } from '$app/types';
import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import { LIST_SOCIAL_COUNTS } from '$mocks/data/lists/LIST_SOCIAL_COUNTS.ts';
import { LIST_DEFAULT_SORT } from '$mocks/data/lists/LIST_DEFAULT_SORT.ts';
import { OFF_MENU_LIST_SORT } from '$mocks/data/lists/OFF_MENU_LIST_SORT.ts';
import { FAVORITES_PATH } from '$mocks/data/users/FAVORITES_PATH.ts';
import { WATCHLIST_PATH } from '$mocks/data/users/WATCHLIST_PATH.ts';
import { buttonNames } from '$test/beds/dom/buttonNames.ts';
import { applyTerm } from '$test/beds/forms/applyTerm.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { openEyeMenu } from '$test/beds/menus/openEyeMenu.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { readCheckedMenuRow } from '$test/beds/menus/readCheckedMenuRow.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { pressMenuCheckbox } from '$test/beds/menus/pressMenuCheckbox.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { recordWrites } from '$test/beds/request/recordWrites.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import { expectOneReplace } from '$test/beds/url/expectOneReplace.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import ListStatsToolbar from './ListStatsToolbar.svelte';
import type { ListStatsToolbarProps } from './_internal/ListStatsToolbarProps.ts';

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  tablet: WELL_KNOWN_MEDIA_QUERY.tabletSmallAndBelow,
});

type WatchlistType = (typeof LIST_TYPES.watchlist)[number];
type ToolbarValues = Partial<
  Omit<ListStatsToolbarProps<WatchlistType>, 'params'>
>;

type ToolbarScreen =
  & {
    path?: ResolvedPathname;
    types?: ReadonlyArray<WatchlistType>;
    defaultSort?: SortParam<string>;
  }
  & (
    | { search?: string; follows?: never }
    // page.url then follows each replace, so the toolbar reads its own picks.
    | { search?: never; follows: true }
  );

const SORT_ROWS = [
  'Rank',
  'Added Date',
  'Title',
  'Release Date',
  'Runtime',
  'Popularity',
  'Rating',
  'Votes',
  'My Rating',
];

async function renderToolbar(
  {
    path = WATCHLIST_PATH,
    search = '',
    types = LIST_TYPES.watchlist,
    defaultSort,
    follows,
    ...props
  }: ToolbarValues & ToolbarScreen = {},
) {
  if (follows) {
    followNavigations(path);
  } else {
    openAt(`${path}${search}`);
  }
  const params = await renderStore(() => useListParams({ types, defaultSort }));
  const toolbarProps = { params, hasWatchedShare: true, host: {}, ...props };
  const rendered = renderComponent(ListStatsToolbar<WatchlistType>, {
    props: toolbarProps,
  });

  return {
    ...rendered,
    rerender: (next: ToolbarValues) =>
      rendered.rerender({ ...toolbarProps, ...next }),
  };
}

const button = (name: string) => screen.getByRole('button', { name });

beforeEach(() => {
  stubClientRects();
  setLayout('desktop');
});

describe('section: ListStatsToolbar', () => {
  describe('type menu', () => {
    it("should list All Types and the screen's types, All checked", async () => {
      await renderToolbar();

      await openMenuByClick('Type: All Types', 'Type');

      expect(readMenuRows('menuitemradio'))
        .toEqual(['All Types', 'Movies', 'Shows', 'Seasons', 'Episodes']);
      expect(readCheckedMenuRow()).toBe('All Types');
    });

    it('should list only the types the params were given', async () => {
      await renderToolbar({
        path: FAVORITES_PATH,
        types: LIST_TYPES.favorites,
      });

      await openMenuByClick('Type: All Types', 'Type');

      expect(readMenuRows('menuitemradio'))
        .toEqual(['All Types', 'Movies', 'Shows']);
    });

    it('should show the type the URL holds', async () => {
      await renderToolbar({ search: '?display=season' });

      expect(button('Type: Seasons')).toHaveTextContent(/^Type: Seasons$/);
    });

    it('should write a picked type', async () => {
      await renderToolbar();
      await openMenuByClick('Type: All Types', 'Type');

      await pickMenuRadio('Movies');

      await waitFor(() =>
        expect(lastReplace()).toBe(`${WATCHLIST_PATH}?display=movie`)
      );
    });
  });

  describe('genre menu', () => {
    it('should list All Genres then the genres by name, capped in height', async () => {
      await renderToolbar();

      const menu = await openMenuByClick('Genre: All Genres', 'Genre');
      const labels = readMenuRows('menuitemradio');

      expect(labels).toHaveLength(25);
      expect(labels.slice(0, 3)).toEqual(['All Genres', 'Action', 'Adventure']);
      expect(labels).toContain('Science Fiction');
      expect(menu).toHaveAttribute('data-limited');
    });

    it('should write a picked genre', async () => {
      await renderToolbar({ search: '?genres=horror' });
      await openMenuByClick('Genre: Horror', 'Genre');

      await pickMenuRadio('Drama');

      await waitFor(() =>
        expect(lastReplace()).toBe(`${WATCHLIST_PATH}?genres=drama`)
      );
    });
  });

  describe('sort', () => {
    it('should list the nine sorts with the current one checked', async () => {
      await renderToolbar({ search: '?sort=votes,desc' });

      await openMenuByClick('Sort: Votes', 'Sort by');

      expect(readMenuRows('menuitemradio')).toEqual(SORT_ROWS);
      expect(readCheckedMenuRow()).toBe('Votes');
    });

    it('should write a picked sort at its default direction', async () => {
      await renderToolbar();
      await openMenuByClick('Sort: Rank', 'Sort by');

      await pickMenuRadio('Title');

      await waitFor(() =>
        expect(lastReplace()).toBe(`${WATCHLIST_PATH}?sort=title,asc`)
      );
    });

    it.each([
      { search: '', pressed: false, glyph: 'sort-ascending' },
      { search: '?sort=rank,desc', pressed: true, glyph: 'sort-descending' },
      { search: '?sort=added,desc', pressed: false, glyph: 'sort-descending' },
      { search: '?sort=added,asc', pressed: true, glyph: 'sort-ascending' },
    ])(
      'should show the direction as $glyph, pressed $pressed, at $search',
      async ({ search, pressed, glyph }) => {
        await renderToolbar({ search });

        expect(button('Sort direction'))
          .toHaveAttribute('aria-pressed', String(pressed));
        expect(glyphClasses(button('Sort direction'))).toEqual([
          expect.stringContaining(`tabler-icon-${glyph}`),
        ]);
      },
    );

    it('should reverse the sort on a press of the direction', async () => {
      await renderToolbar({ search: '?sort=added,desc' });

      await userEvent.click(button('Sort direction'));

      await waitFor(() =>
        expect(lastReplace()).toBe(`${WATCHLIST_PATH}?sort=added,asc`)
      );
    });

    it('should write a pressed eye state', async () => {
      await renderToolbar();
      await openEyeMenu();

      await pressMenuCheckbox('Fade Watched');

      await waitFor(() =>
        expect(lastReplace()).toBe(`${WATCHLIST_PATH}?fade=watched`)
      );
    });
  });

  describe('a choice', () => {
    it.each([
      { trigger: 'Type: All Types', menu: 'Type', pick: 'All Types' },
      { trigger: 'Genre: All Genres', menu: 'Genre', pick: 'All Genres' },
      { trigger: 'Sort: Rank', menu: 'Sort by', pick: 'Rank' },
    ])(
      'should write nothing on a pick of the checked $menu row',
      async ({ trigger, menu, pick }) => {
        await renderToolbar();
        await openMenuByClick(trigger, menu);

        await pickMenuRadio(pick);
        await waitNegativeClaim();

        expect(goto).not.toHaveBeenCalled();
      },
    );

    it('should leave the panel open on a press of an eye toggle, outside it', async () => {
      await renderToolbar();

      await expectEyeKeepsPanelOpen();

      expect(lastReplace()).toBe(`${WATCHLIST_PATH}?fade=watched`);
    });
  });

  describe('stats', () => {
    const READY = { kind: 'ready', data: [] } as const;
    // Two pages of 1,234 items, so no runtime shows.
    const PAGED = {
      status: READY,
      pages: { total: 2 },
      itemCount: 1234,
      minutes: 90,
      listMinutes: null,
    };
    const ONE_PAGE = { ...PAGED, pages: { total: 1 }, itemCount: 5 };
    const SHARE = { watched: 2, total: 5 };

    it('should show no stat while the items load', async () => {
      await renderToolbar();

      expect(queryCountStat('Watched')).toBeNull();
      expect(queryCountStat('Items')).toBeNull();
    });

    it('should show no stat while the watched share loads, the counts known', async () => {
      await renderToolbar({ reading: PAGED });

      expect(queryCountStat('Watched')).toBeNull();
      expect(queryCountStat('Items')).toBeNull();
    });

    it('should show the watched share and the counts at once when the share lands', async () => {
      const { rerender } = await renderToolbar({ reading: ONE_PAGE });
      expect(queryCountStat('Items')).toBeNull();

      await rerender({ watched: SHARE });

      expect(countStat('Watched')).toHaveTextContent(/^40% Watched/);
      expect(countStat('Runtime')).toBeInTheDocument();
      expect(countStat('Items')).toHaveTextContent(/^5 Items$/);
    });

    it('should show the other stats without the watched share once it fails', async () => {
      await renderToolbar({ reading: ONE_PAGE, watched: null });

      expect(queryCountStat('Watched')).toBeNull();
      expect(countStat('Runtime')).toBeInTheDocument();
      expect(countStat('Items')).toHaveTextContent(/^5 Items$/);
    });

    it('should show the watched percentage over its under-count', async () => {
      await renderToolbar({
        reading: PAGED,
        watched: { watched: 1234, total: 4567 },
      });

      expect(countStat('Watched'))
        .toHaveTextContent(/^27% Watched 1,234 \/ 4,567 items$/);
      expect(countStat('Watched').querySelector('.trakt-share-pie'))
        .toBeInTheDocument();
    });

    it('should show no watched share for a list without one', async () => {
      await renderToolbar({ hasWatchedShare: false, reading: PAGED });

      expect(queryCountStat('Watched')).toBeNull();
      expect(countStat('Items')).toBeInTheDocument();
    });

    it('should show the item count', async () => {
      await renderToolbar({ reading: PAGED, watched: SHARE });

      expect(countStat('Items')).toHaveTextContent(/^1,234 Items$/);
    });

    it("should show no stat while a one-page List's minutes load", async () => {
      await renderToolbar({
        reading: { ...ONE_PAGE, status: LOADING_STATUS, minutes: undefined },
        watched: SHARE,
      });

      expect(queryCountStat('Items')).toBeNull();
      expect(queryCountStat('Runtime')).toBeNull();
    });

    it('should show the runtime of a one-page List', async () => {
      await renderToolbar({ reading: ONE_PAGE, watched: SHARE });

      expect(countStat('Runtime')).toHaveTextContent(/^1h 30m Runtime$/);
    });

    it('should drop the runtime past one page', async () => {
      await renderToolbar({ reading: PAGED, watched: SHARE });

      expect(countStat('Items')).toBeInTheDocument();
      expect(queryCountStat('Runtime')).toBeNull();
    });

    it("should show the List's own runtime over the page's sum", async () => {
      await renderToolbar({
        reading: { ...ONE_PAGE, listMinutes: 150 },
        watched: SHARE,
      });

      expect(countStat('Runtime')).toHaveTextContent(/^2h 30m Runtime$/);
    });

    it("should show the List's own runtime past one page", async () => {
      await renderToolbar({
        reading: { ...PAGED, listMinutes: 150 },
        watched: SHARE,
      });

      expect(countStat('Runtime')).toHaveTextContent(/^2h 30m Runtime$/);
    });

    it.each([
      { pages: 'one page', reading: ONE_PAGE },
      { pages: 'two pages', reading: PAGED },
    ])(
      "should show no stat of $pages while the List's own runtime may land, then every one at once",
      async ({ reading }) => {
        const { container, rerender } = await renderToolbar({
          reading: { ...reading, listMinutes: undefined },
          watched: SHARE,
        });
        expect(countStatLabels(container)).toEqual([]);

        await rerender({ reading: { ...reading, listMinutes: 150 } });

        expect(countStatLabels(container))
          .toEqual(['Watched', 'Runtime', 'Items']);
        expect(countStat('Runtime')).toHaveTextContent(/^2h 30m Runtime$/);
      },
    );

    it("should not wait for the List's own runtime once the page fails, its count known", async () => {
      const { container } = await renderToolbar({
        reading: {
          ...PAGED,
          status: FAILED_STATUS,
          minutes: undefined,
          listMinutes: undefined,
        },
        watched: SHARE,
      });

      expect(countStatLabels(container)).toEqual(['Watched', 'Items']);
    });

    it("should show a List's stats past one page without waiting on its page", async () => {
      await renderToolbar({
        reading: { ...PAGED, status: LOADING_STATUS, minutes: undefined },
        watched: SHARE,
      });

      expect(countStat('Items')).toHaveTextContent(/^1,234 Items$/);
      expect(queryCountStat('Runtime')).toBeNull();
    });

    it('should show the item count alone once the page fails, its count known', async () => {
      await renderToolbar({
        hasWatchedShare: false,
        reading: { ...ONE_PAGE, status: FAILED_STATUS, minutes: undefined },
      });

      expect(countStat('Items')).toHaveTextContent(/^5 Items$/);
      expect(queryCountStat('Runtime')).toBeNull();
    });

    it('should show the runtime without the watched share, which is of the item count, once the counts land with none', async () => {
      await renderToolbar({ reading: { ...ONE_PAGE, itemCount: undefined } });

      expect(countStat('Runtime')).toBeInTheDocument();
      expect(queryCountStat('Watched')).toBeNull();
      expect(queryCountStat('Items')).toBeNull();
    });

    describe("a List's likes and comments", () => {
      it('should show the likes, then the comments, after the items', async () => {
        const { container } = await renderToolbar({
          reading: ONE_PAGE,
          watched: SHARE,
          socialCounts: LIST_SOCIAL_COUNTS,
        });

        expect(countStatLabels(container).slice(-3))
          .toEqual(['Items', 'Likes', 'Comments']);
        expect(countStat('Likes')).toHaveTextContent(/^4,161 Likes$/);
        expect(countStat('Comments')).toHaveTextContent(/^2 Comments$/);
      });

      it('should leave their words to the tooltip, as the other stats', async () => {
        await renderToolbar({
          reading: ONE_PAGE,
          watched: SHARE,
          socialCounts: LIST_SOCIAL_COUNTS,
        });

        expect(countStat('Likes')).not.toHaveAttribute('data-label');
        expect(countStat('Comments')).not.toHaveAttribute('data-label');
      });

      it('should like the List from its likes stat', async () => {
        const writes = recordWrites();
        await renderToolbar({
          reading: ONE_PAGE,
          watched: SHARE,
          socialCounts: LIST_SOCIAL_COUNTS,
        });

        await userEvent.click(await settledButton('4,161 Likes'));

        await waitFor(() =>
          expect(writes).toEqual([
            `POST /lists/${LIST_SOCIAL_COUNTS.id}/like`,
          ])
        );
      });

      it('should show neither without the counts, as on the Watchlist and Favorites', async () => {
        await renderToolbar({ reading: ONE_PAGE, watched: SHARE });

        expect(countStat('Items')).toBeInTheDocument();
        expect(queryCountStat('Likes')).toBeNull();
        expect(queryCountStat('Comments')).toBeNull();
      });

      it('should hold them back with the other stats while the items load', async () => {
        await renderToolbar({ socialCounts: LIST_SOCIAL_COUNTS });

        expect(queryCountStat('Likes')).toBeNull();
      });
    });

    it('should show no stat once the read fails', async () => {
      await renderToolbar({
        reading: {
          status: FAILED_STATUS,
          pages: { total: undefined },
          itemCount: undefined,
          minutes: undefined,
          listMinutes: null,
        },
      });

      expect(queryCountStat('Watched')).toBeNull();
      expect(queryCountStat('Items')).toBeNull();
      expect(queryCountStat('Runtime')).toBeNull();
    });
  });

  describe('options panel', () => {
    it('should hold the type, genre and sort menus and the direction under its id', async () => {
      const { container } = await renderToolbar();

      const panel = container.querySelector<HTMLElement>('.toolbar-panel');

      expect(panel).not.toBeNull();
      expect(buttonNames(panel ?? container))
        .toEqual([
          'Type: All Types',
          'Genre: All Genres',
          'Sort: Rank',
          'Sort direction',
        ]);
    });

    it("should end the row with the eye, after the panel's controls", async () => {
      await renderToolbar();

      expect(buttonNames().at(-1)).toBe(
        'Fade or hide',
      );
    });
  });

  describe('title filter', () => {
    it('should replace the URL on a term, dropping the page', async () => {
      await renderToolbar({ search: '?hide=watched&page=2' });

      await applyTerm('Filter by title', 'silo');

      await waitFor(() => expectOneReplace());
      expect(lastReplace()).toBe(`${WATCHLIST_PATH}?hide=watched&terms=silo`);
    });

    it('should show the term the URL holds, the gear undotted', async () => {
      await renderToolbar({ search: '?terms=silo' });

      expect(button('Filter by title: silo')).toBeInTheDocument();
      expect(isGearDotted()).toBe(false);
    });
  });

  describe('the fold', () => {
    it.each(
      [
        { layout: 'tablet', isFolded: true },
        { layout: 'desktop', isFolded: false },
      ] as const,
    )(
      'should read folded $isFolded at $layout',
      async ({ layout, isFolded }) => {
        setLayout(layout);
        const { container } = await renderToolbar();

        const row = container.querySelector('.trakt-options-row');
        expect(row?.classList.contains('is-folded')).toBe(isFolded);
      },
    );
  });

  describe('the gear', () => {
    it('should lead the panel, the title filter and the eye, under a title bar too', async () => {
      await renderToolbar();

      expect(buttonNames()).toEqual([
        'Options',
        'Type: All Types',
        'Genre: All Genres',
        'Sort: Rank',
        'Sort direction',
        'Filter by title',
        'Fade or hide',
      ]);
      expect(controlledBy(button('Options')))
        .toContainElement(button('Type: All Types'));
    });
  });

  describe('the spinner', () => {
    it('should hold the spinner while the host loads', async () => {
      const { container } = await renderToolbar({ host: { loading: true } });

      expect(pendingSpinnerOf(container)).not.toBeNull();
    });
  });

  describe('off the default', () => {
    it('should light no trigger and dot no gear at the defaults', async () => {
      await renderToolbar();

      expect([
        isTriggerChanged('Type: All Types'),
        isTriggerChanged('Genre: All Genres'),
        isTriggerChanged('Sort: Rank'),
        isGearDotted(),
      ]).toEqual([false, false, false, false]);
    });

    it.each([
      ['type', '?display=movie', 'Type: Movies'],
      ['genre', '?genres=drama', 'Genre: Drama'],
      ['sort', '?sort=title,asc', 'Sort: Title'],
      ['sort reversed', '?sort=rank,desc', 'Sort: Rank'],
    ])('should light the %s and dot the gear', async (_, search, name) => {
      await renderToolbar({ search });

      expect([isTriggerChanged(name), isGearDotted()]).toEqual([true, true]);
    });

    it('should leave the gear undotted by the eye, which stays in the row', async () => {
      await renderToolbar({ search: '?hide=watched' });

      expect(isGearDotted()).toBe(false);
    });

    it('should dot the gear on a pick off the default and clear it on a pick back', async () => {
      await renderToolbar({ follows: true });

      await openMenuByClick('Genre: All Genres', 'Genre');
      await pickMenuRadio('Drama');
      await waitFor(() => expect(isGearDotted()).toBe(true));
      expect(isTriggerChanged('Genre: Drama')).toBe(true);

      await openMenuByClick('Genre: Drama', 'Genre');
      await pickMenuRadio('All Genres');
      await waitFor(() => expect(isGearDotted()).toBe(false));
      expect(isTriggerChanged('Genre: All Genres')).toBe(false);
    });
  });

  describe("at a List's own sort", () => {
    it('should light no sort and dot no gear at it', async () => {
      await renderToolbar({ defaultSort: LIST_DEFAULT_SORT });

      expect([isTriggerChanged('Sort: Title'), isGearDotted()])
        .toEqual([false, false]);
    });

    it('should keep the menu order with its own sort checked', async () => {
      await renderToolbar({ defaultSort: LIST_DEFAULT_SORT });

      await openMenuByClick('Sort: Title', 'Sort by');

      expect(readMenuRows('menuitemradio')).toEqual(SORT_ROWS);
      expect(readCheckedMenuRow()).toBe('Title');
    });

    it('should dot the gear on a Rank pick and clear it on a pick back', async () => {
      await renderToolbar({ defaultSort: LIST_DEFAULT_SORT, follows: true });

      await openMenuByClick('Sort: Title', 'Sort by');
      await pickMenuRadio('Rank');
      await waitFor(() => expect(isGearDotted()).toBe(true));
      expect(isTriggerChanged('Sort: Rank')).toBe(true);

      await openMenuByClick('Sort: Rank', 'Sort by');
      await pickMenuRadio('Title');
      await waitFor(() => expect(isGearDotted()).toBe(false));
      expect(isTriggerChanged('Sort: Title')).toBe(false);
    });
  });

  describe("at a List's own sort in a key the menu lacks", () => {
    it('should lead the menu with List order, checked, which dots no gear', async () => {
      await renderToolbar({ defaultSort: OFF_MENU_LIST_SORT });

      expect([isTriggerChanged('Sort: List order'), isGearDotted()])
        .toEqual([false, false]);
      await openMenuByClick('Sort: List order', 'Sort by');
      expect(readMenuRows('menuitemradio'))
        .toEqual(['List order', ...SORT_ROWS]);
      expect(readCheckedMenuRow()).toBe('List order');
    });

    it("should write no sort on a pick of List order, back at the List's direction", async () => {
      await renderToolbar({ defaultSort: OFF_MENU_LIST_SORT, follows: true });

      await openMenuByClick('Sort: List order', 'Sort by');
      await pickMenuRadio('Title');
      await waitFor(() =>
        expect(lastReplace()).toBe(`${WATCHLIST_PATH}?sort=title,asc`)
      );
      expect(button('Sort direction')).toHaveAttribute('aria-pressed', 'false');

      await openMenuByClick('Sort: Title', 'Sort by');
      await pickMenuRadio('List order');

      await waitFor(() => expect(lastReplace()).toBe(WATCHLIST_PATH));
      expect([isTriggerChanged('Sort: List order'), isGearDotted()])
        .toEqual([false, false]);
      expect(button('Sort direction')).toHaveAttribute('aria-pressed', 'false');
    });
  });
});
