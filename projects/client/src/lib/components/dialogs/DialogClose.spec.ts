import HintHost from '$lib/components/tooltip/HintHost.svelte';
import { renderInDialog } from '$test/beds/dialogs/renderInDialog.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import { render, screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import DialogClose from './DialogClose.svelte';

const closeButton = () => screen.getByRole('button', { name: 'Close' });

describe('component: DialogClose', () => {
  it('should close the dialog it stands in', async () => {
    renderInDialog(DialogClose, {});
    const dialog = screen.getByRole('dialog', { name: 'Dialog' });

    await userEvent.click(closeButton());

    await waitFor(() => expect(dialog).not.toBeInTheDocument());
  });

  it('should show its name in a tooltip', async () => {
    stubClientRects();
    render(HintHost);
    renderInDialog(DialogClose, {});

    expect(await hoverTooltipLines(closeButton())).toEqual(['Close']);
  });

  it.each(
    [
      { size: undefined, shown: 'normal' },
      { size: 'large', shown: 'large' },
    ] as const,
  )('should draw the size $size as $shown', ({ size, shown }) => {
    renderInDialog(DialogClose, { size });

    expect(closeButton()).toHaveAttribute('data-size', shown);
  });
});
