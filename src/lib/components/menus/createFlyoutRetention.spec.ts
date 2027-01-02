import { openDialogByClick } from '$test/beds/menus/openDialogByClick.ts';
import MenuHost from '$test/beds/menus/MenuHost.svelte';
import { openMenuByTouch } from '$test/beds/menus/openMenuByTouch.ts';
import { openMenuFromKeyboard } from '$test/beds/menus/openMenuFromKeyboard.ts';
import PopoverHost from '$test/beds/menus/PopoverHost.svelte';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { render, screen, waitFor } from '@testing-library/svelte';
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { createFlyoutRetention } from './createFlyoutRetention.ts';

const trigger = () => screen.getByRole('button', { name: 'Rank' });

// A region holding a menu's trigger, or a popover's, tracked by a retention that claims every control that left.
function renderRegion({ isPopover = false } = {}) {
  const { container } = isPopover
    ? render(PopoverHost)
    : render(MenuHost, { props: { onSelect: vi.fn() } });
  const claim = vi.fn(() => true);
  const retention = createFlyoutRetention({ regionOf: () => container, claim });
  const untrack = retention.track(container);
  onTestFinished(() => untrack?.());

  // The trigger can no longer hold the focus, so the retention lets the claim take it.
  const hide = () => {
    container.style.display = 'none';
    retention.settle(document.body);
  };

  return { container, claim, untrack, hide };
}

beforeEach(() => {
  stubClientRects();
});

describe('createFlyoutRetention', () => {
  it('should claim the region of a menu opened by touch, with no focus event in it', async () => {
    const { container, claim, hide } = renderRegion();
    await openMenuByTouch(trigger(), 'Sort by');

    hide();

    expect(claim).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ region: container }),
    );
  });

  it('should keep the control whose open menu took the focus into its portal', async () => {
    const { container, claim, hide } = renderRegion();
    await openMenuFromKeyboard(trigger(), 'Added Date');

    hide();

    expect(claim).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ region: container }),
    );
  });

  it('should keep the control whose open popover took the focus into its portal', async () => {
    const { container, claim, hide } = renderRegion({ isPopover: true });
    await openDialogByClick('Rate', 'Your rating');
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Weak' })).toHaveFocus()
    );

    hide();

    expect(claim).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ region: container }),
    );
  });

  it('should claim nothing for a menu opened once the region is untracked', async () => {
    const { claim, untrack, hide } = renderRegion();
    untrack?.();
    await openMenuByTouch(trigger(), 'Sort by');

    hide();

    expect(claim).not.toHaveBeenCalled();
  });
});
