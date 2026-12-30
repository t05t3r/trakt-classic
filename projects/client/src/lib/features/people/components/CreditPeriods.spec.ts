import { readHint } from '$lib/components/tooltip/hint.svelte.ts';
import type { CreditPeriod } from '$lib/features/people/creditPeriods.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { buttonNames } from '$test/beds/dom/buttonNames.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { emulateFocusVisible } from '$test/beds/focus/emulateFocusVisible.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import { tooltipOf } from '$test/beds/tooltip/tooltipOf.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CreditPeriods from './CreditPeriods.svelte';

const PERIODS: ReadonlyArray<CreditPeriod> = [
  { start: 2025, count: 11, watched: 1, hint: 'Odysseus' },
  { start: 2020, count: 44, watched: 0, hint: undefined },
  { start: 2015, count: 1, watched: 1, hint: 'Mark Watney' },
];
const UNKNOWN = PERIODS.map((period) => ({ ...period, watched: undefined }));

function renderPeriods(
  { periods = PERIODS, selected = '', hasHints = true }: {
    periods?: ReadonlyArray<CreditPeriod>;
    selected?: string;
    hasHints?: boolean;
  } = {},
) {
  const onPress = vi.fn();
  const { container } = renderComponent(CreditPeriods, {
    props: { periods, selected, hasHints, onPress },
  });

  return { container, onPress };
}

const row = (name: RegExp) => screen.getByRole('button', { name });

const shareOf = (element: HTMLElement, name: string) =>
  assertDefined(element.querySelector<HTMLElement>('.period-track')).style
    .getPropertyValue(name);

describe('component: CreditPeriods', () => {
  beforeEach(() => {
    stubClientRects();
  });

  it('should list a toggle button a period, named with its watched part', () => {
    renderPeriods();
    const list = screen.getByRole('list', { name: 'Credits by period' });

    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    expect(buttonNames(list)).toEqual([
      '2025–2029, 11 credits, 1 watched',
      '2020–2024, 44 credits, 0 watched',
      '2015–2019, 1 credit, 1 watched',
    ]);
  });

  it('should show the label and the count of a period', () => {
    renderPeriods();

    expect(row(/^2025/)).toHaveTextContent(/^2025–2029\s*11$/);
  });

  it('should size the bars by the largest count, and light the watched part', () => {
    renderPeriods();
    const first = row(/^2025/);

    expect(shareOf(first, '--period-share')).toBe('0.25');
    expect(shareOf(first, '--period-watched-share')).toBe(String(1 / 44));
    expect(shareOf(row(/^2020/), '--period-share')).toBe('1');
    expect(first.style.getPropertyValue('--period-color'))
      .toBe('var(--person-color-period-light-blue)');
  });

  it('should leave the watched part out while the watch history is not known', () => {
    const { container } = renderPeriods({ periods: UNKNOWN });

    expect(buttonNames(container)).toEqual([
      '2025–2029, 11 credits',
      '2020–2024, 44 credits',
      '2015–2019, 1 credit',
    ]);
    expect(shareOf(row(/^2025/), '--period-share')).toBe('0.25');
    expect(shareOf(row(/^2025/), '--period-watched-share')).toBe('0');
  });

  it('should press the selected period alone', () => {
    renderPeriods({ selected: '2020' });

    expect(screen.getAllByRole('button', { pressed: true }))
      .toEqual([row(/^2020/)]);
    expect(screen.getAllByRole('button', { pressed: false })).toHaveLength(2);
  });

  it('should press none with no period selected', () => {
    renderPeriods();

    expect(screen.queryByRole('button', { pressed: true })).toBeNull();
  });

  it("should hand over a pressed row's first year", async () => {
    const { onPress } = renderPeriods({ selected: '2020' });

    await userEvent.click(row(/^2025/));

    expect(onPress).toHaveBeenCalledExactlyOnceWith('2025');
  });

  it('should hand over no period on a press of the selected row', async () => {
    const { onPress } = renderPeriods({ selected: '2020' });

    await userEvent.click(row(/^2020/));

    expect(onPress).toHaveBeenCalledExactlyOnceWith('');
  });

  it('should say the role the person is best known for on a hover', async () => {
    renderPeriods();

    expect(await hoverTooltipLines(row(/^2025/)))
      .toEqual(['Best known for Odysseus']);
  });

  it("should open the tooltip on the keyboard's focus too", async () => {
    renderPeriods();
    emulateFocusVisible();

    await userEvent.tab();

    await waitFor(() =>
      expect(tooltipOf(row(/^2025/)))
        .toHaveTextContent('Best known for Odysseus')
    );
  });

  it.each([
    { name: 'for a period with no hint', hasHints: true, period: /^2020/ },
    { name: 'where the hints are off', hasHints: false, period: /^2025/ },
  ])('should have no tooltip $name', ({ hasHints, period }) => {
    renderPeriods({ hasHints });

    expect(readHint(row(period))).toBeUndefined();
  });
});
