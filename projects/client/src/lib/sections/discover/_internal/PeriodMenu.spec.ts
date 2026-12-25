import type { DiscoverPeriod } from '$lib/requests/models/DiscoverPeriod.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { placeMenuTrigger } from '$test/beds/menus/placeMenuTrigger.ts';
import { readCheckedMenuRow } from '$test/beds/menus/readCheckedMenuRow.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { isTriggerChanged } from '$test/beds/subnav/isTriggerChanged.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import { screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PeriodMenu from './PeriodMenu.svelte';

function renderMenu(value: DiscoverPeriod) {
  const onChange = vi.fn();
  renderComponent(PeriodMenu, { props: { value, onChange } });
  return { onChange };
}

const trigger = () =>
  screen.getByRole('button', { name: 'Period: Last 7 Days' });

beforeEach(() => {
  stubClientRects();
});

describe('section: PeriodMenu', () => {
  const PERIODS = [
    ['daily', 'Last Day'],
    ['weekly', 'Last 7 Days'],
    ['monthly', 'Last 30 Days'],
    ['all', 'All Time'],
  ] as const;

  it.each(PERIODS)(
    'should list the four periods with %s checked, the trigger named through its label',
    async (value, label) => {
      renderMenu(value);

      await openMenuByClick(`Period: ${label}`, 'Period');

      expect(readMenuRows('menuitemradio')).toEqual([
        'Last Day',
        'Last 7 Days',
        'Last 30 Days',
        'All Time',
      ]);
      expect(readCheckedMenuRow()).toBe(label);
    },
  );

  it.each(PERIODS.filter(([value]) => value !== 'weekly'))(
    'should light the trigger on %s, off the default period',
    (value, label) => {
      renderMenu(value);

      expect(isTriggerChanged(`Period: ${label}`)).toBe(true);
    },
  );

  it('should leave the trigger unlit on the default period', () => {
    renderMenu('weekly');

    expect(isTriggerChanged('Period: Last 7 Days')).toBe(false);
  });

  it('should show a calendar and a caret on an icon trigger', () => {
    renderMenu('weekly');

    expect(glyphClasses(trigger())).toEqual([
      expect.stringContaining('tabler-icon-calendar'),
      expect.stringContaining('tabler-icon-caret-down-filled'),
    ]);
    expect(trigger()).toHaveAttribute('data-variant', 'icon');
  });

  it('should show the current period in its tooltip', async () => {
    renderMenu('weekly');

    expect(await hoverTooltipLines(trigger())).toEqual(['Last 7 Days']);
  });

  it('should open its menu aligned to the end', async () => {
    renderMenu('weekly');
    placeMenuTrigger(trigger());

    const menu = await openMenuByClick('Period: Last 7 Days', 'Period');

    expect(menu).toHaveAttribute('data-align', 'end');
  });

  it('should hand a picked period to its setter', async () => {
    const { onChange } = renderMenu('weekly');
    await openMenuByClick('Period: Last 7 Days', 'Period');

    await pickMenuRadio('Last 30 Days');

    expect(onChange).toHaveBeenCalledExactlyOnceWith('monthly');
  });
});
