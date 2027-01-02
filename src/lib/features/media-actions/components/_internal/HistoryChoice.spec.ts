import { render, screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { dateField } from '$test/beds/forms/dateField.ts';
import { describeDateFieldMenu } from '$test/beds/forms/describeDateFieldMenu.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import HistoryChoice from './HistoryChoice.svelte';

const trigger = () => screen.getByRole('button', { name: 'Add another play' });
const menu = () =>
  screen.queryByRole('menu', { name: 'When did you watch this?' });
const openChoice = () =>
  openMenuByClick('Add another play', 'When did you watch this?');
const field = () => dateField('When did you watch this?');

const openField = async () => {
  await openChoice();
  await userEvent.click(screen.getByRole('menuitem', { name: 'Other date' }));
  await waitFor(() => expect(field()).toHaveFocus());
};

beforeEach(() => {
  stubClientRects();
});

describe('component: HistoryChoice', () => {
  it('should open from its side icon', async () => {
    render(HistoryChoice, { props: { onAdd: vi.fn() } });

    expect(trigger()).toHaveAccessibleName('Add another play');
    expect(menu()).not.toBeInTheDocument();

    expect(await openChoice()).toBeVisible();
  });

  it('should align its end with the side icon', async () => {
    render(HistoryChoice, { props: { onAdd: vi.fn() } });
    const choice = await openChoice();

    await waitFor(() => expect(choice).toHaveAttribute('data-align', 'end'));
  });

  it('should offer now, the release date and another date', async () => {
    render(HistoryChoice, { props: { onAdd: vi.fn() } });
    await openChoice();

    expect(readMenuRows()).toEqual(['Just now', 'Release date', 'Other date']);
  });

  it.each([
    ['Just now', 'now'],
    ['Release date', 'released'],
  ])('should add at %s and close', async (row, at) => {
    const onAdd = vi.fn();
    render(HistoryChoice, { props: { onAdd } });
    await openChoice();

    await userEvent.click(screen.getByRole('menuitem', { name: row }));

    expect(onAdd).toHaveBeenCalledExactlyOnceWith(at);
    await waitFor(() => expect(menu()).not.toBeInTheDocument());
  });

  describeDateFieldMenu({
    name: 'on Other date',
    label: 'When did you watch this?',
    trigger,
    open: async () => {
      const onAdd = vi.fn();
      render(HistoryChoice, { props: { onAdd } });
      await openField();
      return () => onAdd.mock.calls;
    },
    appliedAt: (date) => [date],
    focusAfterApply: trigger,
  });
});
