import { goto } from '$app/navigation';
import { HISTORY_ITEM_URLS } from '$mocks/data/users/HISTORY_ITEM_URLS.ts';
import { dateField } from '$test/beds/forms/dateField.ts';
import { dateFieldDialog } from '$test/beds/forms/dateFieldDialog.ts';
import { describeDateFieldMenu } from '$test/beds/forms/describeDateFieldMenu.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { render, screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import MoreActionsMenu from './MoreActionsMenu.svelte';

const MOVIE = { type: 'movie', id: 12 } as const;
const SHOW = { type: 'show', id: 12 } as const;
const ACTION = () => Promise.resolve(true);

const openMore = () => openMenuByClick('More actions', 'More actions');
const trigger = () => screen.getByRole('button', { name: 'More actions' });
const fieldDialog = () => dateFieldDialog('When did you drop this?');
const field = () => dateField('When did you drop this?');

const openField = async () => {
  await openMore();
  await userEvent.click(screen.getByRole('menuitem', { name: 'Drop show' }));
  await waitFor(() => expect(field()).toHaveFocus());
};

beforeEach(() => {
  stubClientRects();
});

describe('component: MoreActionsMenu', () => {
  it('should hold View history, aligned to the side icon', async () => {
    render(MoreActionsMenu, { props: { target: MOVIE, hasHistory: true } });

    const menu = await openMore();

    expect(readMenuRows()).toEqual(['View history']);
    await waitFor(() => expect(menu).toHaveAttribute('data-align', 'end'));
  });

  it.each(HISTORY_ITEM_URLS)(
    "should open a $type's history at $url",
    async ({ type, url }) => {
      render(MoreActionsMenu, {
        props: { target: { type, id: 12 }, hasHistory: true },
      });
      await openMore();

      await userEvent.click(screen.getByRole('menuitem'));

      expect(vi.mocked(goto)).toHaveBeenLastCalledWith(url);
    },
  );

  it('should read View history, then Drop show', async () => {
    render(MoreActionsMenu, {
      props: { target: SHOW, hasHistory: true, onDrop: ACTION },
    });

    await openMore();

    expect(readMenuRows()).toEqual(['View history', 'Drop show']);
  });

  it('should read View history, then Restore show', async () => {
    render(MoreActionsMenu, {
      props: { target: SHOW, hasHistory: true, onRestore: ACTION },
    });

    await openMore();

    expect(readMenuRows()).toEqual(['View history', 'Restore show']);
  });

  it('should hold Restore show alone with no history to view', async () => {
    render(MoreActionsMenu, {
      props: { target: SHOW, hasHistory: false, onRestore: ACTION },
    });

    await openMore();

    expect(readMenuRows()).toEqual(['Restore show']);
  });

  it('should offer no trigger with no row to hold', () => {
    render(MoreActionsMenu, { props: { target: SHOW, hasHistory: false } });

    expect(screen.queryByRole('button', { name: 'More actions' })).toBeNull();
  });

  describe('Drop show', () => {
    describeDateFieldMenu({
      name: 'its date field',
      label: 'When did you drop this?',
      trigger,
      open: async () => {
        const onDrop = vi.fn(ACTION);
        render(MoreActionsMenu, {
          props: { target: SHOW, hasHistory: true, onDrop },
        });
        await openField();
        return () => onDrop.mock.calls;
      },
      appliedAt: (date) => [date],
      focusAfterApply: trigger,
    });

    it('should close, run nothing and focus the trigger when the row goes away', async () => {
      const onDrop = vi.fn(ACTION);
      const { rerender } = render(MoreActionsMenu, {
        props: { target: SHOW, hasHistory: true, onDrop },
      });
      await openField();

      await rerender({ onDrop: undefined });

      await waitFor(() => expect(fieldDialog()).not.toBeInTheDocument());
      await waitFor(() => expect(trigger()).toHaveFocus());
      await waitNegativeClaim();
      expect(onDrop).not.toHaveBeenCalled();
    });

    it('should close and run nothing when the trigger goes away with the row', async () => {
      const onDrop = vi.fn(ACTION);
      const { rerender } = render(MoreActionsMenu, {
        props: { target: SHOW, hasHistory: false, onDrop },
      });
      await openField();

      await rerender({ onDrop: undefined });

      await waitFor(() => expect(fieldDialog()).not.toBeInTheDocument());
      expect(screen.queryByRole('button', { name: 'More actions' })).toBeNull();
      await waitNegativeClaim();
      expect(onDrop).not.toHaveBeenCalled();
    });
  });

  it('should run onRestore from Restore show', async () => {
    const onRestore = vi.fn(ACTION);
    render(MoreActionsMenu, {
      props: { target: SHOW, hasHistory: true, onRestore },
    });
    await openMore();

    await userEvent.click(
      screen.getByRole('menuitem', { name: 'Restore show' }),
    );

    expect(onRestore).toHaveBeenCalledOnce();
  });
});
