import { renderComponent } from '#test/beds/component/renderComponent.ts';
import { stubClientRects } from '#test/beds/menus/stubClientRects.ts';
import { hoverTooltipLines } from '#test/beds/tooltip/hoverTooltipLines.ts';
import { screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import OptionsGear from './OptionsGear.svelte';
import type { OptionsGearProps } from './OptionsGearProps.ts';

const PANEL_ID = 'options-panel';
const GEAR_ID = 'options-gear';

function renderGear(overrides: Partial<OptionsGearProps> = {}) {
  const ontoggle = vi.fn();
  renderComponent(OptionsGear, {
    props: {
      id: GEAR_ID,
      isFolded: false,
      open: false,
      panelId: PANEL_ID,
      ontoggle,
      ...overrides,
    },
  });

  return {
    ontoggle,
    gear: screen.getByRole('button', { name: 'Options' }),
  };
}

describe('component: OptionsGear', () => {
  it.each([
    [false, 'false'],
    [true, 'true'],
  ])(
    'should mark the gear expanded %s, controlling the panel',
    (open, expanded) => {
      const { gear } = renderGear({ open });

      expect(gear).toHaveAttribute('aria-expanded', expanded);
      expect(gear).toHaveAttribute('aria-controls', PANEL_ID);
    },
  );

  it('should give the gear the id it is handed, for the focus to find it', () => {
    const { gear } = renderGear();

    expect(gear).toHaveAttribute('id', GEAR_ID);
  });

  it.each([true, false])(
    'should mark itself folded, which displays it, while folded is %s',
    (isFolded) => {
      const { gear } = renderGear({ isFolded });

      expect(gear.classList.contains('is-folded')).toBe(isFolded);
    },
  );

  it('should toggle the panel when the gear is pressed', async () => {
    const { ontoggle, gear } = renderGear();

    await userEvent.click(gear);

    expect(ontoggle).toHaveBeenCalledOnce();
  });

  it('should show its name in a tooltip', async () => {
    stubClientRects();
    const { gear } = renderGear();

    expect(await hoverTooltipLines(gear)).toEqual(['Options']);
  });

  it.each([true, false])(
    'should show its dot while changed is %s',
    (changed) => {
      const { gear } = renderGear({ changed });

      expect(gear.querySelector('.options-gear-dot') !== null).toBe(changed);
    },
  );

  it('should hide the dot from assistive technology', () => {
    const { gear } = renderGear({ changed: true });

    expect(gear.querySelector('.options-gear-dot'))
      .toHaveAttribute('aria-hidden', 'true');
  });
});
