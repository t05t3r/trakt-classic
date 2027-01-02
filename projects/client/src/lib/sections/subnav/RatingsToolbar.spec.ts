import { expectEyeKeepsPanelOpen } from '$test/beds/subnav/expectEyeKeepsPanelOpen.ts';
import { isGearDotted } from '$test/beds/subnav/isGearDotted.ts';
import { isTriggerChanged } from '$test/beds/subnav/isTriggerChanged.ts';
import { countStat } from '$test/beds/stats/countStat.ts';
import { queryCountStat } from '$test/beds/stats/queryCountStat.ts';
import { goto } from '$app/navigation';
import { useRatingsParams } from '$lib/features/ratings/stores/useRatingsParams.ts';
import { useDividers } from '$lib/stores/useDividers.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { RATINGS_PATH } from '$mocks/data/users/RATINGS_PATH.ts';
import { buttonNames } from '$test/beds/dom/buttonNames.ts';
import { controlledBy } from '$test/beds/dom/controlledBy.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { applyTerm } from '$test/beds/forms/applyTerm.ts';
import { openEyeMenu } from '$test/beds/menus/openEyeMenu.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { readCheckedMenuRow } from '$test/beds/menus/readCheckedMenuRow.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { pressMenuCheckbox } from '$test/beds/menus/pressMenuCheckbox.ts';
import { readCheckedMenuCheckboxes } from '$test/beds/menus/readCheckedMenuCheckboxes.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { renderFiltersToolbar } from '$test/beds/subnav/renderFiltersToolbar.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { expectOneReplace } from '$test/beds/url/expectOneReplace.ts';
import { lastPush } from '$test/beds/url/lastPush.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import RatingsToolbar from './RatingsToolbar.svelte';

const renderToolbar = renderFiltersToolbar(RatingsToolbar, {
  path: RATINGS_PATH,
  useParams: useRatingsParams,
  defaults: (params) => ({ params, dividers: useDividers(), host: {} }),
});

const button = (name: string) => screen.getByRole('button', { name });

beforeEach(() => {
  stubClientRects();
});

describe('section: RatingsToolbar', () => {
  describe('type menu', () => {
    it('should list All Types and the four types, All checked', async () => {
      await renderToolbar();

      await openMenuByClick('Type: All Types', 'Type');

      expect(readMenuRows('menuitemradio'))
        .toEqual(['All Types', 'Movies', 'Shows', 'Seasons', 'Episodes']);
      expect(readCheckedMenuRow()).toBe('All Types');
    });

    it('should push the bare path on a pick of the All row', async () => {
      await renderToolbar({ filters: 'shows/all' });
      await openMenuByClick('Type: Shows', 'Type');

      await pickMenuRadio('All Types');

      await waitFor(() => expect(lastPush()).toBe(RATINGS_PATH));
    });

    it('should write nothing on a pick of the checked row again', async () => {
      await renderToolbar({ filters: 'movies/all' });
      await openMenuByClick('Type: Movies', 'Type');

      await pickMenuRadio('Movies');
      await waitNegativeClaim();

      expect(goto).not.toHaveBeenCalled();
    });

    it('should sit in the start block, alone', async () => {
      const { container } = await renderToolbar();

      const start = assertDefined(container.querySelector<HTMLElement>(
        '.toolbar-start',
      ));

      expect(buttonNames(start))
        .toEqual(['Type: All Types']);
    });
  });

  describe('stats', () => {
    it('should show no item count while it loads', async () => {
      await renderToolbar();

      expect(queryCountStat('Items')).toBeNull();
    });

    it('should show the item count, with its word wide', async () => {
      await renderToolbar({ itemCount: 641 });

      expect(countStat('Items')).toHaveTextContent(/^641 Items$/);
      expect(countStat('Items')).toHaveAttribute('data-label', 'wide');
    });
  });

  describe('rating menu', () => {
    it('should list All Ratings, then 10 down to 1 as plain text, All checked', async () => {
      await renderToolbar();

      await openMenuByClick('Rating: All Ratings', 'Rating');

      expect(readMenuRows('menuitemradio')).toEqual([
        'All Ratings',
        '10 - Totally Ninja!',
        '9 - Superb',
        '8 - Great',
        '7 - Good',
        '6 - Fair',
        '5 - Meh',
        '4 - Poor',
        '3 - Bad',
        '2 - Terrible',
        '1 - Weak Sauce :(',
      ]);
      expect(readCheckedMenuRow()).toBe('All Ratings');
    });

    it('should show the rating the path holds', async () => {
      await renderToolbar({ filters: 'all/8' });

      expect(button('Rating: 8 - Great')).toHaveTextContent(
        /^Rating: 8 - Great$/,
      );
    });

    it('should push a picked rating, keeping the type and the search but the page', async () => {
      await renderToolbar({
        filters: 'movies/all',
        search: '?hide=watched&page=3',
      });
      await openMenuByClick('Rating: All Ratings', 'Rating');

      await pickMenuRadio('8 - Great');

      await waitFor(() =>
        expect(lastPush()).toBe(`${RATINGS_PATH}/movies/8?hide=watched`)
      );
    });

    it('should push the bare path on a pick of All Ratings under All Types', async () => {
      await renderToolbar({ filters: 'all/8' });
      await openMenuByClick('Rating: 8 - Great', 'Rating');

      await pickMenuRadio('All Ratings');

      await waitFor(() => expect(lastPush()).toBe(RATINGS_PATH));
    });

    it('should sit in the options', async () => {
      const { container } = await renderToolbar();

      expect(container.querySelector('.toolbar-panel'))
        .toContainElement(button('Rating: All Ratings'));
    });

    it.each([
      { filters: '', trigger: 'Rating: All Ratings', row: 'All Ratings' },
      { filters: 'all/8', trigger: 'Rating: 8 - Great', row: '8 - Great' },
    ])(
      'should write nothing on a pick of the checked $row row',
      async ({ filters, trigger, row }) => {
        await renderToolbar({ filters });
        await openMenuByClick(trigger, 'Rating');

        await pickMenuRadio(row);
        await waitNegativeClaim();

        expect(goto).not.toHaveBeenCalled();
      },
    );
  });

  describe('dividers toggle', () => {
    // The panel hides on phones until the gear opens it; the toggle stays.
    it('should follow the panel, outside it', async () => {
      await renderToolbar();

      const panel = assertDefined(controlledBy(button('Options')));
      const toggle = button('Toggle Dividers');
      expect(follows(panel, toggle)).toBe(true);
      expect(panel).not.toContainElement(toggle);
    });

    it('should flip the instance the screen hands it', async () => {
      const dividers = useDividers();
      await renderToolbar({ dividers });

      await userEvent.click(button('Toggle Dividers'));

      expect(await readKnown(dividers.shown)).toBe(false);
    });
  });

  describe('eye', () => {
    it('should replace the URL on a press of a Fade toggle, keeping the page', async () => {
      await renderToolbar({ search: '?page=2' });
      await openEyeMenu();

      await pressMenuCheckbox('Fade Watched');

      await waitFor(() => expectOneReplace());
      expect(lastReplace()).toBe(`${RATINGS_PATH}?page=2&fade=watched`);
    });

    it('should replace the URL on a press of a Hide toggle, dropping the page', async () => {
      await renderToolbar({ search: '?page=2' });
      await openEyeMenu();

      await pressMenuCheckbox('Hide Watched');

      await waitFor(() => expectOneReplace());
      expect(lastReplace()).toBe(`${RATINGS_PATH}?hide=watched`);
    });

    it('should show the state the URL holds', async () => {
      await renderToolbar({ search: '?fade=watched' });

      await openEyeMenu();

      expect(readCheckedMenuCheckboxes()).toEqual(['Fade Watched']);
    });

    it('should leave the panel open on a press of a toggle, outside it', async () => {
      await renderToolbar();

      await expectEyeKeepsPanelOpen();
    });
  });

  describe('title filter', () => {
    it('should replace the URL on a term, dropping the page', async () => {
      await renderToolbar({ search: '?hide=watched&page=2' });

      await applyTerm('Filter by title', 'silo');

      await waitFor(() => expectOneReplace());
      expect(lastReplace()).toBe(`${RATINGS_PATH}?hide=watched&terms=silo`);
    });

    it('should show the term the URL holds, the gear undotted', async () => {
      await renderToolbar({ search: '?terms=silo' });

      expect(button('Filter by title: silo')).toBeInTheDocument();
      expect(isGearDotted()).toBe(false);
    });
  });

  describe('the frame', () => {
    it('should hold the controls in order, the gear before the panel and the toggle, the title filter and the eye after it', async () => {
      await renderToolbar();

      expect(buttonNames()).toEqual([
        'Options',
        'Type: All Types',
        'Rating: All Ratings',
        'Toggle Dividers',
        'Filter by title',
        'Fade or hide',
      ]);
    });
  });

  describe('the phone gear', () => {
    it('should control the panel that holds the type menu, then the rating menu', async () => {
      await renderToolbar();

      const panel = assertDefined(controlledBy(button('Options')));

      expect(buttonNames(panel))
        .toEqual(['Type: All Types', 'Rating: All Ratings']);
    });
  });

  describe('off the default', () => {
    it('should light no trigger and dot no gear at the defaults', async () => {
      await renderToolbar();

      expect([
        isTriggerChanged('Type: All Types'),
        isTriggerChanged('Rating: All Ratings'),
        isGearDotted(),
      ]).toEqual([false, false, false]);
    });

    it.each([
      ['type', 'shows', 'Type: Shows'],
      ['rating', 'all/8', 'Rating: 8 - Great'],
    ])('should light the %s and dot the gear', async (_, filters, name) => {
      await renderToolbar({ filters });

      expect([isTriggerChanged(name), isGearDotted()]).toEqual([true, true]);
    });

    it('should leave the gear undotted by the eye, which stays in the row', async () => {
      await renderToolbar({ search: '?hide=watched' });

      expect(isGearDotted()).toBe(false);
    });
  });
});
