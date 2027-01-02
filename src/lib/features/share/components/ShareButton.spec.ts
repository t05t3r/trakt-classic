import { OFFICIAL_LIST_PAGE_PATH } from '$mocks/data/lists/OFFICIAL_LIST_PAGE_PATH.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { stubClipboard } from '$test/beds/environment/stubClipboard.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ShareButton from './ShareButton.svelte';

describe('component: ShareButton', () => {
  const renderShare = (label?: string) =>
    renderComponent(ShareButton, {
      props: { href: OFFICIAL_LIST_PAGE_PATH, label },
    });

  it('should copy the address on this site', async () => {
    const written = stubClipboard();
    renderShare();

    await userEvent.click(screen.getByRole('button', { name: 'Share' }));

    await waitFor(() =>
      expect(written).toEqual([
        `${window.location.origin}${OFFICIAL_LIST_PAGE_PATH}`,
      ])
    );
  });

  it('should keep its short tooltip under a name of its own', async () => {
    stubClientRects();
    renderShare('Share "Silos"');

    const share = screen.getByRole('button', { name: 'Share "Silos"' });

    expect(await hoverTooltipLines(share)).toEqual(['Share']);
  });

  it('should draw its glyph in the count colour', () => {
    renderShare();

    expect(screen.getByRole('button').querySelector('svg'))
      .toHaveAttribute('data-color', 'count');
  });
});
