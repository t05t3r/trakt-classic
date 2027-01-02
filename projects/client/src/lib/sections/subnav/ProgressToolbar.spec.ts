import { expectEyeKeepsPanelOpen } from '$test/beds/subnav/expectEyeKeepsPanelOpen.ts';
import { isGearDotted } from '$test/beds/subnav/isGearDotted.ts';
import { isTriggerChanged } from '$test/beds/subnav/isTriggerChanged.ts';
import { countStat } from '$test/beds/stats/countStat.ts';
import { queryCountStat } from '$test/beds/stats/queryCountStat.ts';
import { goto } from '$app/navigation';
import { PROGRESS_SORTS } from '$lib/features/progress/PROGRESS_SORTS.ts';
import { useProgressParams } from '$lib/features/progress/stores/useProgressParams.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { PROGRESS_PATH } from '$mocks/data/users/PROGRESS_PATH.ts';
import { buttonNames } from '$test/beds/dom/buttonNames.ts';
import { applyTerm } from '$test/beds/forms/applyTerm.ts';
import { controlledBy } from '$test/beds/dom/controlledBy.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { openEyeMenu } from '$test/beds/menus/openEyeMenu.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { readCheckedMenuRow } from '$test/beds/menus/readCheckedMenuRow.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { readCheckedMenuCheckboxes } from '$test/beds/menus/readCheckedMenuCheckboxes.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { filtersPath } from '$test/beds/lists/filtersPath.ts';
import { renderFiltersToolbar } from '$test/beds/subnav/renderFiltersToolbar.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { expectOneReplace } from '$test/beds/url/expectOneReplace.ts';
import { lastPush } from '$test/beds/url/lastPush.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import ProgressToolbar from './ProgressToolbar.svelte';

const renderToolbar = renderFiltersToolbar(ProgressToolbar, {
  path: PROGRESS_PATH,
  useParams: useProgressParams,
  defaults: (params) => ({ params, host: {} }),
});

const button = (name: string) => screen.getByRole('button', { name });

beforeEach(() => {
  stubClientRects();
});

describe('section: ProgressToolbar', () => {
  describe('view switcher', () => {
    it.each([
      { filters: '', view: 'Watched' },
      { filters: 'dropped', view: 'Dropped' },
    ])(
      'should read $view on the $view view, its row checked of the two',
      async ({ filters, view }) => {
        await renderToolbar({ filters });

        expect(button(`View: ${view}`)).toHaveTextContent(
          new RegExp(`^View: ${view}$`),
        );
        await openMenuByClick(`View: ${view}`, 'View');

        expect(readMenuRows('menuitemradio')).toEqual(['Watched', 'Dropped']);
        expect(readCheckedMenuRow()).toBe(view);
      },
    );

    it.each([
      { filters: '', from: 'Watched', to: 'Dropped', path: 'dropped' },
      { filters: 'dropped', from: 'Dropped', to: 'Watched', path: '' },
    ])(
      'should push the $to view on a pick, keeping the search but the page',
      async ({ filters, from, to, path }) => {
        await renderToolbar({ filters, search: '?fade=watched&page=2' });
        await openMenuByClick(`View: ${from}`, 'View');

        await pickMenuRadio(to);

        await waitFor(() =>
          expect(lastPush()).toBe(
            `${filtersPath(PROGRESS_PATH, path)}?fade=watched`,
          )
        );
      },
    );

    it('should sit in the start block, alone', async () => {
      const { container } = await renderToolbar();
      const start = assertDefined(container.querySelector<HTMLElement>(
        '.toolbar-start',
      ));
      expect(buttonNames(start))
        .toEqual(['View: Watched']);
    });
  });

  describe('sort', () => {
    it.each([
      { filters: '', view: 'watched' as const },
      { filters: 'dropped', view: 'dropped' as const },
    ])(
      "should list the $view view's own sorts, its default checked",
      async ({ filters, view }) => {
        await renderToolbar({ filters });

        await openMenuByClick('Sort: Watched Date', 'Sort by');

        expect(readMenuRows('menuitemradio'))
          .toEqual(PROGRESS_SORTS[view].map(({ label }) => label()));
        expect(readCheckedMenuRow()).toBe('Watched Date');
      },
    );

    it('should push a picked sort at its default direction, keeping the search but the page', async () => {
      await renderToolbar({ search: '?fade=watched&page=3' });
      await openMenuByClick('Sort: Watched Date', 'Sort by');

      await pickMenuRadio('Title');

      await waitFor(() =>
        expect(lastPush())
          .toBe(`${PROGRESS_PATH}/watched/title/asc?fade=watched`)
      );
    });

    it.each([
      { filters: '', glyph: 'sort-descending', pressed: false },
      {
        filters: 'watched/added/asc',
        glyph: 'sort-descending',
        pressed: false,
      },
      {
        filters: 'watched/added/desc',
        glyph: 'sort-ascending',
        pressed: true,
      },
      {
        filters: 'dropped/added/asc',
        glyph: 'sort-descending',
        pressed: false,
      },
      {
        filters: 'dropped/added/desc',
        glyph: 'sort-ascending',
        pressed: true,
      },
      { filters: 'watched/title/asc', glyph: 'sort-ascending', pressed: false },
      {
        filters: 'watched/title/desc',
        glyph: 'sort-descending',
        pressed: true,
      },
      {
        filters: 'dropped/hidden/desc',
        glyph: 'sort-descending',
        pressed: false,
      },
      { filters: 'dropped/hidden/asc', glyph: 'sort-ascending', pressed: true },
    ])(
      'should show the order on screen as $glyph, pressed $pressed, at "$filters"',
      async ({ filters, glyph, pressed }) => {
        await renderToolbar({ filters });

        const direction = button('Sort direction');
        expect(glyphClasses(direction)).toEqual([
          expect.stringContaining(`tabler-icon-${glyph}`),
        ]);
        expect(direction).toHaveAttribute('aria-pressed', String(pressed));
      },
    );

    it('should push the reversed sort on a press of the direction', async () => {
      await renderToolbar({ filters: 'dropped/hidden/asc' });

      await userEvent.click(button('Sort direction'));

      await waitFor(() =>
        expect(lastPush()).toBe(`${PROGRESS_PATH}/dropped/hidden/desc`)
      );
    });

    it.each([
      { trigger: 'View: Watched', menu: 'View', pick: 'Watched' },
      {
        trigger: 'Sort: Watched Date',
        menu: 'Sort by',
        pick: 'Watched Date',
      },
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

    it('should hold the sort menu and the direction alone in the options', async () => {
      const { container } = await renderToolbar();

      const options = assertDefined(container.querySelector<HTMLElement>(
        '.toolbar-options',
      ));

      expect(buttonNames(options))
        .toEqual(['Sort: Watched Date', 'Sort direction']);
    });
  });

  describe('title filter', () => {
    it.each(['', 'dropped'])(
      'should replace the URL on a term at "%s", dropping the page',
      async (filters) => {
        await renderToolbar({ filters, search: '?fade=watched&page=2' });

        await applyTerm('Filter by title', 'silo');

        await waitFor(() => expectOneReplace());
        expect(lastReplace()).toBe(
          `${filtersPath(PROGRESS_PATH, filters)}?fade=watched&terms=silo`,
        );
      },
    );

    it('should show the term the URL holds, the gear undotted', async () => {
      await renderToolbar({ search: '?terms=silo' });

      expect(button('Filter by title: silo')).toBeInTheDocument();
      expect(isGearDotted()).toBe(false);
    });
  });

  describe('eye', () => {
    it('should show the state the URL holds', async () => {
      await renderToolbar({ search: '?hide_completed=true' });

      await openEyeMenu();

      expect(readCheckedMenuCheckboxes()).toEqual(['Hide Watched']);
    });

    it('should replace the URL on a press of a toggle, leaving the panel open outside it', async () => {
      await renderToolbar({ search: '?page=2' });

      await expectEyeKeepsPanelOpen();

      expect(lastReplace()).toBe(`${PROGRESS_PATH}?page=2&fade=watched`);
    });
  });

  describe('stats', () => {
    it('should show no stat while the stats load', async () => {
      await renderToolbar();

      expect(queryCountStat('Watched')).toBeNull();
      expect(queryCountStat('Time left to watch')).toBeNull();
      expect(queryCountStat('shows')).toBeNull();
    });

    it.each([
      {
        completed: 1234,
        aired: 4567,
        text: /^27% Watched 1,234 \/ 4,567 episodes$/,
      },
      { completed: 545, aired: 783, text: /^69% Watched 545 \/ 783 episodes$/ },
    ])(
      'should show the floored watched share over its under-count at $completed of $aired',
      async ({ completed, aired, text }) => {
        await renderToolbar({
          stats: { completed, aired, minutesLeft: 0, shows: 9 },
        });

        expect(countStat('Watched')).toHaveTextContent(text);
        expect(countStat('Watched').querySelector('.trakt-share-pie'))
          .toBeInTheDocument();
      },
    );

    it('should show a share of 0% while no episode has aired', async () => {
      await renderToolbar({
        stats: { completed: 0, aired: 0, minutesLeft: 0, shows: 0 },
      });

      expect(countStat('Watched'))
        .toHaveTextContent(/^0% Watched 0 \/ 0 episodes$/);
    });

    it('should show the time left over the episodes left', async () => {
      await renderToolbar({
        stats: { completed: 545, aired: 783, minutesLeft: 11104, shows: 55 },
      });

      expect(countStat('Time left to watch'))
        .toHaveTextContent(/^7d 17h 4m Time left to watch 238 episodes$/);
    });

    it('should show the shows count, with its word wide', async () => {
      await renderToolbar({
        stats: { completed: 545, aired: 783, minutesLeft: 11104, shows: 55 },
      });

      expect(countStat('shows')).toHaveTextContent(/^55 shows$/);
      expect(countStat('shows')).toHaveAttribute('data-label', 'wide');
    });
  });

  describe('the frame', () => {
    it('should hold the controls in order, the gear before the panel, the title filter and the eye after it', async () => {
      await renderToolbar();

      expect(buttonNames()).toEqual([
        'Options',
        'View: Watched',
        'Sort: Watched Date',
        'Sort direction',
        'Filter by title',
        'Fade or hide',
      ]);
    });

    it('should open the panel that holds the view and the sort from the phone gear', async () => {
      await renderToolbar();

      const panel = assertDefined(controlledBy(button('Options')));
      await userEvent.click(button('Options'));

      expect(buttonNames(panel))
        .toEqual(['View: Watched', 'Sort: Watched Date', 'Sort direction']);
      expect(button('Options')).toHaveAttribute('aria-expanded', 'true');
    });

    it('should keep the stats, the title filter and the eye in the row, outside the panel', async () => {
      const { container } = await renderToolbar();

      const panel = assertDefined(controlledBy(button('Options')));
      expect(panel).not.toContainElement(button('Filter by title'));
      expect(panel).not.toContainElement(button('Fade or hide'));
      expect(panel).not.toContainElement(
        container.querySelector('.trakt-count-stat'),
      );
    });
  });

  describe('off the default', () => {
    it('should light no trigger and dot no gear at the defaults', async () => {
      await renderToolbar();

      expect([
        isTriggerChanged('View: Watched'),
        isTriggerChanged('Sort: Watched Date'),
        isGearDotted(),
      ]).toEqual([false, false, false]);
    });

    it.each([
      ['the dropped view', 'dropped', 'View: Dropped'],
      ['another sort', 'watched/title/asc', 'Sort: Title'],
      [
        'the default sort reversed',
        'watched/added/desc',
        'Sort: Watched Date',
      ],
    ])('should light the control under %s and dot the gear', async (
      _,
      filters,
      name,
    ) => {
      await renderToolbar({ filters });

      expect([isTriggerChanged(name), isGearDotted()]).toEqual([true, true]);
    });

    it("should hold the dropped view's default sort as no change of the sort", async () => {
      await renderToolbar({ filters: 'dropped' });

      expect(isTriggerChanged('Sort: Watched Date')).toBe(false);
    });
  });
});
