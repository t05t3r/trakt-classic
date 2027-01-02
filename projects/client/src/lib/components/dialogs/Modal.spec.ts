import { beforeNavigate } from '$app/navigation';
import { buttonSnippet } from '$test/beds/buttons/buttonSnippet.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { emulateFocusVisible } from '$test/beds/focus/emulateFocusVisible.ts';
import { COMPOSING } from '$test/beds/keyboard/COMPOSING.ts';
import { stubOverflow } from '$test/beds/layout/stubOverflow.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { paragraphSnippet } from '$test/beds/text/paragraphSnippet.ts';
import HintsHost from '$test/beds/tooltip/HintsHost.svelte';
import { fireNavigation } from '$test/beds/url/fireNavigation.ts';
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Modal from './Modal.svelte';

const children = paragraphSnippet('Body text');

const body = () => screen.getByText('Body text').parentElement;
const button = (name: string) => screen.getByRole('button', { name });

describe('component: Modal', () => {
  it('should make a body that overflows a tab stop', () => {
    stubOverflow();

    render(Modal, { title: 'Title', onClose: vi.fn(), children });

    expect(body()).toHaveAttribute('tabindex', '0');
  });

  it('should leave a body that fits out of the tab order', () => {
    render(Modal, { title: 'Title', onClose: vi.fn(), children });

    expect(body()).not.toHaveAttribute('tabindex');
  });

  it('should take the focus from a hint that opens with it', async () => {
    emulateFocusVisible();
    stubClientRects();
    render(HintsHost);
    await userEvent.keyboard('{Shift}');

    // A menu picked from the keyboard hands the focus back to its hinted trigger as the dialog opens.
    screen.getByRole('link', { name: 'Poster' }).focus();
    render(Modal, { title: 'Title', onClose: vi.fn(), children });

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus()
    );
  });

  it.each(COMPOSING)(
    'should not ask its owner to close it on the Escape that ends a composition inside it, marked by $mark',
    async ({ init }) => {
      const onClose = vi.fn();
      render(Modal, { title: 'Title', onClose, children });
      const close = screen.getByRole('button', { name: 'Close' });
      await waitFor(() => expect(close).toHaveFocus());

      fireEvent.keyDown(close, { key: 'Escape', ...init });
      await waitNegativeClaim();
      expect(onClose).not.toHaveBeenCalled();

      fireEvent.keyDown(close, { key: 'Escape' });
      await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    },
  );

  describe('opened from the keyboard, with the tooltip of its x open', () => {
    const openWithTooltip = async () => {
      const onClose = vi.fn();
      emulateFocusVisible();
      stubClientRects();
      await userEvent.keyboard('{Shift}');
      renderComponent(Modal, {
        props: {
          title: 'Title',
          onClose,
          children: buttonSnippet('Body'),
          footer: buttonSnippet('Footer'),
        },
      });
      await waitFor(() =>
        expect(button('Close')).toHaveAccessibleDescription('Close')
      );
      expect(button('Close')).toHaveFocus();

      return onClose;
    };

    it.each([
      { keys: 'Tab', isBack: false, reached: 'Body' },
      { keys: 'Shift+Tab', isBack: true, reached: 'Footer' },
    ])(
      'should keep the focus inside on $keys, and close the tooltip',
      async ({ isBack, reached }) => {
        await openWithTooltip();

        await userEvent.tab({ shift: isBack });

        expect(button(reached)).toHaveFocus();
        expect(button('Close')).not.toHaveAccessibleDescription();
      },
    );

    it('should ask its owner to close it on one Escape', async () => {
      const onClose = await openWithTooltip();

      await userEvent.keyboard('{Escape}');

      await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
    });
  });

  describe('before a navigation', () => {
    it.each(
      [
        { name: 'a link', type: 'link' },
        { name: 'a history step', type: 'popstate' },
        { name: 'a goto to another pathname', type: 'goto' },
      ] as const,
    )('should ask its owner to close it on $name', ({ type }) => {
      const onClose = vi.fn();
      render(Modal, { title: 'Title', onClose, children });

      fireNavigation(beforeNavigate, {
        type,
        from: '/movies/heretic-2024',
        to: '/users/me/history',
      });

      expect(onClose).toHaveBeenCalledOnce();
    });

    it('should stay open on a goto that keeps the pathname', () => {
      const onClose = vi.fn();
      render(Modal, { title: 'Title', onClose, children });

      fireNavigation(beforeNavigate, {
        from: '/users/me/history?page=3',
        to: '/users/me/history?page=2',
      });

      expect(onClose).not.toHaveBeenCalled();
    });

    it('should ask the owner it has when the navigation starts', async () => {
      const first = vi.fn();
      const second = vi.fn();
      const { rerender } = render(Modal, {
        title: 'Title',
        onClose: first,
        children,
      });
      await rerender({ onClose: second });

      fireNavigation(beforeNavigate, { type: 'popstate' });

      expect(first).not.toHaveBeenCalled();
      expect(second).toHaveBeenCalledOnce();
    });
  });
});
