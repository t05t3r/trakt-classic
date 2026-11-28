import { REMOVALS } from '$test/beds/focus/REMOVALS.ts';
import ToolbarFilterBandHost from '$test/beds/lists/ToolbarFilterBandHost.svelte';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { render, screen, waitFor } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

const renderBand = (filter: string | null) =>
  render(ToolbarFilterBandHost, { props: { filter } });

const button = (name: string) => screen.getByRole('button', { name });
const clearButton = () => screen.queryByRole('button', { name: 'Clear Silo' });

describe('section: ToolbarFilterBand', () => {
  it('should render the toolbar and no band while no filter applies', () => {
    renderBand(null);

    expect(button('Options')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Clear/ })).toBeNull();
  });

  it('should render the band for the filter that applies, after the toolbar', () => {
    renderBand('Silo');

    const end = button('End');
    const clear = button('Clear Silo');
    expect(end.compareDocumentPosition(clear)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  describe('a filter that clears with the focus in its band', () => {
    it.each(REMOVALS)(
      "should hand the focus to the gear, past the toolbar's stats, where removal $removal",
      async ({ emulate }) => {
        const { rerender } = renderBand('Silo');
        emulate();

        clearButton()?.focus();
        await rerender({ filter: null });

        await waitFor(() => expect(clearButton()).toBeNull());
        await waitFor(() => expect(button('Options')).toHaveFocus());
      },
    );

    it("should hand the focus to the panel's first control where the gear is not displayed", async () => {
      const { rerender } = renderBand('Silo');
      button('Options').hidden = true;

      clearButton()?.focus();
      await rerender({ filter: null });

      await waitFor(() => expect(clearButton()).toBeNull());
      await waitFor(() => expect(button('Genre: All Genres')).toHaveFocus());
    });

    it('should leave a focus that moved off the band where it is', async () => {
      const { rerender } = renderBand('Silo');
      clearButton()?.focus();
      button('View: Watched').focus();

      await rerender({ filter: null });

      await waitFor(() => expect(clearButton()).toBeNull());
      await waitNegativeClaim();
      expect(button('View: Watched')).toHaveFocus();
    });
  });
});
