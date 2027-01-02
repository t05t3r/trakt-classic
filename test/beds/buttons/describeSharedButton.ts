import type { SharedButtonProps } from '#lib/components/buttons/_internal/SharedButtonProps.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

type DescribeSharedButtonParams = {
  name: string;
  // Through `renderComponent`, whose bed shows the tooltip.
  renderButton: (props: SharedButtonProps) => void;
};

const LABEL = 'Reply';
const REASON = 'Commenting is paused.';

export function describeSharedButton({ name, renderButton }: DescribeSharedButtonParams) {
  const renderPressed = async (blocked?: boolean | string) => {
    stubClientRects();
    const press = vi.fn();
    renderButton({
      label: LABEL,
      blocked,
      onclick: press,
      // What a menu or a popover opens on.
      onpointerdown: press,
      onkeydown: press,
    });
    const button = screen.getByRole('button');

    await userEvent.click(button);
    await userEvent.keyboard('{Enter}');

    return { press, button };
  };

  describe(name, () => {
    // The open look is CSS keyed on this attribute.
    it.each([true, false])(
      'should spread the rest of its props on the button, as aria-expanded %s',
      (expanded) => {
        renderButton({ label: LABEL, 'aria-expanded': expanded });

        expect(screen.getByRole('button', { name: LABEL })).toHaveAttribute(
          'aria-expanded',
          `${expanded}`,
        );
      },
    );

    it('should be a plain button that keeps its own class and name over spread props', () => {
      // Shaped like the untyped trigger props a `Popover` spreads.
      const triggerProps: Record<string, unknown> = {
        class: 'other',
        'aria-label': 'Other',
      };
      renderButton({ label: LABEL, ...triggerProps });
      const button = screen.getByRole('button', { name: LABEL });

      expect(button.className).toMatch(/^trakt-/);
      expect(button).not.toHaveClass('other');
      expect(button).toHaveAttribute('type', 'button');
    });

    it('should ignore a press and a key and keep the focus while blocked, with its reason in a tooltip and at the end of its name', async () => {
      const { press, button } = await renderPressed(REASON);

      expect(press).not.toHaveBeenCalled();
      expect(button).toHaveFocus();
      expect(button).toHaveAttribute('aria-disabled', 'true');
      expect(button).toHaveClass('is-blocked');
      expect(button).toHaveAccessibleName(`${LABEL}, ${REASON}`);
      await waitFor(() => expect(button).toHaveAccessibleDescription(REASON));
    });

    it('should take the keyboard focus while blocked, and say why in a tooltip', async () => {
      stubClientRects();
      renderButton({ label: LABEL, blocked: REASON });

      await userEvent.tab();
      const button = screen.getByRole('button', {
        name: `${LABEL}, ${REASON}`,
      });

      expect(button).toHaveFocus();
      await waitFor(() => expect(button).toHaveAccessibleDescription(REASON));
    });

    it('should ignore a press and a key and keep the focus and its name while blocked with no reason', async () => {
      const { press, button } = await renderPressed(true);

      expect(press).not.toHaveBeenCalled();
      expect(button).toHaveFocus();
      expect(button).toHaveAttribute('aria-disabled', 'true');
      expect(button).toHaveClass('is-blocked');
      expect(button).toHaveAccessibleName(LABEL);
    });

    it('should take a press and a key while not blocked', async () => {
      const { press, button } = await renderPressed();

      // The pointer and its click, then the key and its click.
      expect(press).toHaveBeenCalledTimes(4);
      expect(button).not.toHaveAttribute('aria-disabled');
      expect(button).not.toHaveClass('is-blocked');
      expect(button).toHaveAccessibleName(LABEL);
    });
  });
}
