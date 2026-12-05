import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import SidenavCollapse from './SidenavCollapse.svelte';

function renderTab(expanded: boolean) {
  const onToggle = vi.fn();
  renderComponent(SidenavCollapse, { props: { expanded, onToggle } });

  return {
    onToggle,
    tab: screen.getByRole('button', { name: 'Toggle sidebar' }),
  };
}

describe('component: SidenavCollapse', () => {
  it.each([
    [true, 'true', 'tabler-icon-arrows-diagonal-minimize-2'],
    [false, 'false', 'tabler-icon-arrows-diagonal'],
  ])(
    'should mark the tab expanded %s, with its glyph and place for that state',
    (expanded, ariaExpanded, glyph) => {
      const { tab } = renderTab(expanded);

      expect(tab).toHaveAttribute('aria-expanded', ariaExpanded);
      expect(tab.querySelector('svg')).toHaveClass(glyph);
      // The class that moves the tab past the collapsed sidenav's end edge.
      expect(tab.classList.contains('is-collapsed')).toBe(!expanded);
    },
  );

  it('should hide its glyph from assistive technology', () => {
    const { tab } = renderTab(true);

    expect(tab.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('should hint its label', async () => {
    stubClientRects();
    const { tab } = renderTab(true);

    await userEvent.hover(tab);

    await waitFor(() =>
      expect(tab).toHaveAccessibleDescription('Toggle sidebar')
    );
  });

  it('should toggle the sidenav when pressed', async () => {
    const { onToggle, tab } = renderTab(true);

    await userEvent.click(tab);

    expect(onToggle).toHaveBeenCalledOnce();
  });
});
