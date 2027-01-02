import { readHint } from '#lib/components/tooltip/hint.svelte.ts';
import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { pendingSpinnerOf } from '#test/beds/feedback/pendingSpinnerOf.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import IconCheck from '@tabler/icons-svelte/icons/check';
import { describe, expect, it, vi } from 'vitest';
import ActionButtonHost from '#test/beds/buttons/ActionButtonHost.svelte';
import { ariaLabelsOf } from '#test/beds/dom/ariaLabelsOf.ts';
import { emulateFocusVisible } from '#test/beds/focus/emulateFocusVisible.ts';
import ActionButton from './ActionButton.svelte';

function renderActionButton(
  props: {
    selected?: boolean;
    isUpdating?: boolean;
    isUnknown?: boolean;
    isInert?: boolean;
    blockedReason?: string;
    underInfo?: string;
    percent?: number;
  } = {},
) {
  const onclick = vi.fn();
  const { container } = renderComponent(ActionButton, {
    props: {
      color: 'watch',
      icon: IconCheck,
      label: 'Add to history',
      onclick,
      ...props,
    },
  });
  const root = container.querySelector('.trakt-action-button');

  return { onclick, root, container };
}

const mainButton = () => screen.getByRole('button', { name: /history/i });

describe('component: ActionButton', () => {
  it('should show its label and colour', () => {
    const { root } = renderActionButton({ selected: false });

    expect(mainButton()).toHaveTextContent('Add to history');
    expect(root).toHaveAttribute('data-color', 'watch');
  });

  it.each([
    { percent: 83, valueNow: '83' },
    { percent: 0, valueNow: '0' },
    { percent: undefined, valueNow: undefined },
  ])(
    'should draw a bar at $valueNow given the percent $percent',
    ({ percent, valueNow }) => {
      const { root } = renderActionButton({ selected: true, percent });

      expect(
        root?.querySelector('[role="progressbar"]')
          ?.getAttribute('aria-valuenow'),
      ).toBe(valueNow);
    },
  );

  it('should leave the bar to the label for a screen reader', () => {
    renderActionButton({ selected: true, percent: 83 });

    expect(screen.queryByRole('progressbar')).toBeNull();
  });

  it.each([
    [true, true],
    [false, false],
    [undefined, false],
  ])('should show selected %s as selected: %s', (selected, isSelected) => {
    const { root } = renderActionButton({ selected });

    expect(root?.classList.contains('is-selected')).toBe(isSelected);
  });

  it.each([true, false])(
    'should call onclick when selected is %s',
    async (selected) => {
      const { onclick } = renderActionButton({ selected });

      await userEvent.click(mainButton());

      expect(onclick).toHaveBeenCalledOnce();
    },
  );

  it('should ignore a click while its state is unknown', async () => {
    const { onclick } = renderActionButton({ selected: undefined });

    await userEvent.click(mainButton());

    expect(onclick).not.toHaveBeenCalled();
  });

  it.each([
    [undefined, 'true'],
    [true, 'false'],
    [false, 'false'],
  ])(
    'should mark itself disabled only while its state is unknown, selected %s',
    (selected, ariaDisabled) => {
      renderActionButton({ selected });

      expect(mainButton()).toHaveAttribute('aria-disabled', ariaDisabled);
    },
  );

  it.each([
    { state: 'inert', props: { selected: true, isInert: true } },
    { state: 'inert', props: { selected: false, isInert: true } },
    { state: 'unknown', props: { selected: true, isUnknown: true } },
    { state: 'unknown', props: { selected: false, isUnknown: true } },
  ])(
    'should ignore a click while $state, selected $props.selected',
    async ({ props }) => {
      const { onclick } = renderActionButton(props);

      await userEvent.click(mainButton());

      expect(onclick).not.toHaveBeenCalled();
      expect(mainButton()).toHaveAttribute('aria-disabled', 'true');
    },
  );

  it.each([
    { state: 'inert', props: { isInert: true } },
    { state: 'unknown', props: { isUnknown: true } },
  ])('should keep showing its selected state while $state', ({ props }) => {
    const { root } = renderActionButton({ selected: true, ...props });

    expect(root).toHaveClass('is-selected');
  });

  // The dimming is CSS keyed on this class; a spinner or a reason already shows why.
  it.each(
    [
      {
        when: 'its state is unknown',
        props: { selected: undefined },
        isDimmed: true,
      },
      {
        when: 'a value it needs is unknown',
        props: { selected: true, isUnknown: true },
        isDimmed: true,
      },
      {
        when: 'inert',
        props: { selected: true, isInert: true },
        isDimmed: false,
      },
      { when: 'open to a click', props: { selected: false }, isDimmed: false },
      {
        when: 'updating',
        props: { selected: true, isUnknown: true, isUpdating: true },
        isDimmed: false,
      },
      {
        when: 'blocked',
        props: {
          selected: false,
          isUnknown: true,
          blockedReason: 'Not released yet',
        },
        isDimmed: false,
      },
    ],
  )(
    'should set the inert mark while $when to $isDimmed',
    ({ props, isDimmed }) => {
      const { root } = renderActionButton(props);

      expect(root?.classList.contains('is-inert')).toBe(isDimmed);
    },
  );

  describe('while blocked', () => {
    it('should ignore a click and keep the focus, with its reason in a tooltip and at the end of its name', async () => {
      emulateFocusVisible();
      const { onclick, root } = renderActionButton({
        selected: false,
        blockedReason: 'Not released yet',
      });

      await userEvent.click(mainButton());

      expect(onclick).not.toHaveBeenCalled();
      expect(mainButton()).toHaveFocus();
      expect(mainButton()).toHaveAttribute('aria-disabled', 'true');
      expect(mainButton())
        .toHaveAccessibleName('Add to history, Not released yet');
      await waitFor(() =>
        expect(mainButton()).toHaveAccessibleDescription('Not released yet')
      );
      expect(root).toHaveClass('is-blocked');
    });

    it('should carry no reason and no blocked look otherwise', () => {
      const { root } = renderActionButton({ selected: false, isInert: true });

      expect(readHint(mainButton())).toBeUndefined();
      expect(root).not.toHaveClass('is-blocked');
    });
  });

  it('should show its glyph when idle', () => {
    const { container } = renderActionButton({ selected: false });

    expect(container.querySelector('.tabler-icon-check')).not.toBeNull();
    expect(pendingSpinnerOf(container)).toBeNull();
    expect(mainButton()).toHaveAttribute('aria-busy', 'false');
  });

  it('should swap its glyph for a spinner while updating', () => {
    const { container } = renderActionButton({
      selected: false,
      isUpdating: true,
    });

    expect(container.querySelector('.tabler-icon-check')).toBeNull();
    expect(pendingSpinnerOf(container)).not.toBeNull();
    expect(mainButton()).toHaveAttribute('aria-busy', 'true');
  });

  it('should show the under-info line when it has a value', () => {
    renderActionButton({
      selected: true,
      underInfo: '1 play · last 6 Jul 2026',
    });

    expect(mainButton()).toHaveTextContent('1 play · last 6 Jul 2026');
  });

  it('should leave the under-info line out without a value', () => {
    const { container } = renderActionButton({ selected: true });

    expect(container.querySelector('.action-button-under-info')).toBeNull();
  });

  it.each([true, false])(
    'should mark its text as two-line while the under-info line renders, selected %s',
    (selected) => {
      const { container } = renderActionButton({
        selected,
        underInfo: 'Added 6 Jul 2026',
      });

      expect(container.querySelector('.action-button-text')).toHaveClass(
        'has-under-info',
      );
    },
  );

  it('should not mark its text as two-line without an under-info line', () => {
    const { container } = renderActionButton({ selected: true });

    expect(container.querySelector('.action-button-text')).not.toHaveClass(
      'has-under-info',
    );
  });

  it('should lay its side icons beside the main button, not inside it', async () => {
    const onclick = vi.fn();
    const onside = vi.fn();
    const { container } = renderComponent(ActionButtonHost, {
      props: { onclick, onside },
    });

    expect(container.querySelector('button button')).toBeNull();
    expect(
      ariaLabelsOf(container.querySelectorAll('.action-button-side > button')),
    ).toEqual(['Add another play', 'Drop']);

    await userEvent.click(screen.getByRole('button', { name: 'Drop' }));

    expect(onside).toHaveBeenCalledExactlyOnceWith('drop');
    expect(onclick).not.toHaveBeenCalled();
  });
});
