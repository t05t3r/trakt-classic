import { beforeNavigate } from '$app/navigation';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { renderRemovableStore } from '#test/beds/store/renderRemovableStore.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { fireNavigation } from '#test/beds/url/fireNavigation.ts';
import { screen, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { tick } from 'svelte';
import { describe, expect, it } from 'vitest';
import { ConfirmationType } from './models/ConfirmationType.ts';
import { useConfirm } from './useConfirm.ts';

const REMOVE_PARAMS = {
  type: ConfirmationType.RemoveFromHistory,
  title: 'Heretic',
  count: 3,
};

const REMOVE_PLAY_PARAMS = {
  type: ConfirmationType.RemovePlay,
  title: 'Heretic',
};

async function footerButtons(name: string) {
  const dialog = await screen.findByRole('dialog', { name });

  return within(dialog).getAllByRole('button', {
    name: (buttonName) => buttonName !== 'Close',
  });
}

describe('useConfirm', () => {
  it('should show the dialog with its title, body and both buttons', async () => {
    const { confirmAsync } = await renderStore(useConfirm);

    void confirmAsync(REMOVE_PARAMS);

    const dialog = await screen.findByRole('dialog', {
      name: 'Remove from history?',
    });
    expect(
      within(dialog).getByText(
        'Remove all 3 plays of "Heretic" from your history?',
      ),
    ).toBeVisible();
    expect(
      within(dialog).getByRole('button', { name: 'Remove from History' }),
    ).toBeVisible();
    expect(within(dialog).getByRole('button', { name: 'Cancel' }))
      .toBeVisible();
  });

  it.each([
    {
      type: ConfirmationType.RemoveFromHistory,
      count: 1,
      heading: 'Remove from history?',
      message: 'Remove the play of "Silo" from your history?',
      button: 'Remove from History',
    },
    {
      type: ConfirmationType.RemoveFromHistory,
      count: 12,
      heading: 'Remove from history?',
      message: 'Remove all 12 plays of "Silo" from your history?',
      button: 'Remove from History',
    },
    {
      type: ConfirmationType.MarkShowWatched,
      count: 1,
      heading: 'Mark as watched?',
      message:
        'Mark the one aired episode of "Silo" as watched? If it is already watched, it gets another play.',
      button: 'Mark as Watched',
    },
    {
      type: ConfirmationType.MarkShowWatched,
      count: 20,
      heading: 'Mark as watched?',
      message:
        'Mark all 20 aired episodes of "Silo" as watched? Episodes already watched get another play.',
      button: 'Mark as Watched',
    },
  ])(
    'should word $type for a count of $count',
    async ({ type, count, heading, message, button }) => {
      const { confirmAsync } = await renderStore(useConfirm);

      void confirmAsync({ type, title: 'Silo', count });

      const dialog = await screen.findByRole('dialog', { name: heading });
      expect(within(dialog).getByText(message)).toBeVisible();
      expect(within(dialog).getByRole('button', { name: button }))
        .toBeVisible();
    },
  );

  describe('button order', () => {
    it('should put the cancel first in a dialog with one action', async () => {
      const { confirmAsync } = await renderStore(useConfirm);

      void confirmAsync(REMOVE_PARAMS);

      const buttons = await footerButtons('Remove from history?');
      expect(buttons.map((button) => button.textContent?.trim())).toEqual([
        'Cancel',
        'Remove from History',
      ]);
      expect(buttons.at(0)).toHaveClass('trakt-bordered-button');
      expect(buttons.at(1)).toHaveClass('trakt-accent-button');
    });

    it('should put both actions before the cancel in a dialog with two', async () => {
      const { confirmAsync } = await renderStore(useConfirm);

      void confirmAsync(REMOVE_PLAY_PARAMS);

      const buttons = await footerButtons('Remove from history?');
      expect(buttons.map((button) => button.textContent?.trim())).toEqual([
        'Only this play',
        'All plays',
        'No',
      ]);
      expect(buttons.at(0)).toHaveClass('trakt-accent-button');
      expect(buttons.at(1)).toHaveClass('trakt-accent-button');
      expect(buttons.at(2)).toHaveClass('trakt-bordered-button');
    });
  });

  describe('confirmAsync', () => {
    it.each([
      { button: 'Only this play', answer: true },
      { button: 'All plays', answer: 'alternate' },
      { button: 'No', answer: false },
    ])(
      'should resolve $answer when $button is clicked',
      async ({ button, answer }) => {
        const { confirmAsync } = await renderStore(useConfirm);

        const result = confirmAsync(REMOVE_PLAY_PARAMS);
        await userEvent.click(
          await screen.findByRole('button', { name: button }),
        );

        await expect(result).resolves.toBe(answer);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      },
    );

    it('should resolve false for a second dialog with two actions, and leave the first one to answer', async () => {
      const { confirmAsync } = await renderStore(useConfirm);

      const first = confirmAsync(REMOVE_PLAY_PARAMS);
      await screen.findByRole('dialog', { name: 'Remove from history?' });

      await expect(confirmAsync(REMOVE_PLAY_PARAMS)).resolves.toBe(false);
      await userEvent.click(screen.getByRole('button', { name: 'All plays' }));
      await expect(first).resolves.toBe('alternate');
    });

    it('should resolve true when the action is confirmed', async () => {
      const { confirmAsync } = await renderStore(useConfirm);

      const result = confirmAsync(REMOVE_PARAMS);
      await userEvent.click(
        await screen.findByRole('button', { name: 'Remove from History' }),
      );

      await expect(result).resolves.toBe(true);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should resolve false when Cancel is clicked', async () => {
      const { confirmAsync } = await renderStore(useConfirm);

      const result = confirmAsync(REMOVE_PARAMS);
      await userEvent.click(
        await screen.findByRole('button', { name: 'Cancel' }),
      );

      await expect(result).resolves.toBe(false);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should resolve false when Escape is pressed', async () => {
      const { confirmAsync } = await renderStore(useConfirm);

      const result = confirmAsync(REMOVE_PARAMS);
      await screen.findByRole('dialog');
      await userEvent.keyboard('{Escape}');

      await expect(result).resolves.toBe(false);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should resolve false when the close button is clicked', async () => {
      const { confirmAsync } = await renderStore(useConfirm);

      const result = confirmAsync(REMOVE_PARAMS);
      await userEvent.click(
        await screen.findByRole('button', { name: 'Close' }),
      );

      await expect(result).resolves.toBe(false);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should resolve false when the backdrop is clicked', async () => {
      const { confirmAsync } = await renderStore(useConfirm);

      const result = confirmAsync(REMOVE_PARAMS);
      await screen.findByRole('dialog');
      // jsdom lays the dialog out at 0,0, so a press at 1,1 lands outside it.
      await userEvent.pointer({
        keys: '[MouseLeft]',
        target: assertDefined(document.querySelector('.trakt-modal-overlay')),
        coords: { clientX: 1, clientY: 1 },
      });

      await expect(result).resolves.toBe(false);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should resolve false when a navigation leaves the page', async () => {
      const { confirmAsync } = await renderStore(useConfirm);

      const result = confirmAsync(REMOVE_PARAMS);
      await screen.findByRole('dialog');
      fireNavigation(beforeNavigate, { type: 'popstate' });

      await expect(result).resolves.toBe(false);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should resolve false and show nothing once the component that asks is destroyed', async () => {
      const { store, remove } = await renderRemovableStore(useConfirm);

      await remove();
      const result = store.confirmAsync(REMOVE_PARAMS);

      await waitNegativeClaim();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      await expect(result).resolves.toBe(false);
    });

    it('should resolve false for a request raised while another is open', async () => {
      const { confirmAsync } = await renderStore(useConfirm);

      const first = confirmAsync(REMOVE_PARAMS);
      await screen.findByRole('dialog', { name: 'Remove from history?' });
      const second = confirmAsync({
        type: ConfirmationType.MarkShowWatched,
        title: 'Silo',
        count: 20,
      });

      await expect(second).resolves.toBe(false);
      await tick();
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAccessibleName('Remove from history?');
      expect(
        within(dialog).getByText(
          'Remove all 3 plays of "Heretic" from your history?',
        ),
      ).toBeVisible();
      await userEvent.click(
        screen.getByRole('button', { name: 'Remove from History' }),
      );
      await expect(first).resolves.toBe(true);
    });
  });
});
