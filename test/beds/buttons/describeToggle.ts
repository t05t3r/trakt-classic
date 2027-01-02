import type { ToggleState } from '#lib/components/buttons/toToggleProps.ts';
import { pendingSpinnerOf } from '#test/beds/feedback/pendingSpinnerOf.ts';
import { glyphClasses } from '#test/beds/menus/glyphClasses.ts';
import { screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

type DescribeToggleParams = {
  name: string;
  // What `renderToggle` draws: the toggle's accessible name, and a class of its glyph.
  toggleName: string;
  glyphClass: string;
  renderToggle: (state: ToggleState) => void;
};

export function describeToggle({
  name,
  toggleName,
  glyphClass,
  renderToggle,
}: DescribeToggleParams) {
  const toggleOf = (state: Partial<ToggleState> = {}) => {
    renderToggle({ onToggle: vi.fn(), ...state });

    return screen.getByRole('button', { name: toggleName });
  };

  describe(name, () => {
    it('should call its toggle on a press, neither pressed, busy nor inert by default', async () => {
      const onToggle = vi.fn();
      const toggle = toggleOf({ onToggle });

      await userEvent.click(toggle);

      expect(onToggle).toHaveBeenCalledTimes(1);
      expect(toggle).toHaveAttribute('type', 'button');
      expect(toggle).toHaveAttribute('aria-pressed', 'false');
      expect(toggle).toHaveAttribute('aria-busy', 'false');
      expect(toggle).toHaveAttribute('aria-disabled', 'false');
    });

    it('should read as pressed when pressed', () => {
      expect(toggleOf({ pressed: true })).toHaveAttribute('aria-pressed', 'true');
    });

    it('should ignore a press and read as disabled while inert, its focus and name kept', async () => {
      const onToggle = vi.fn();
      const toggle = toggleOf({ isInert: true, onToggle });

      await userEvent.click(toggle);

      expect(onToggle).not.toHaveBeenCalled();
      expect(toggle).toHaveAttribute('aria-disabled', 'true');
      expect(toggle).toHaveFocus();
      expect(toggle).toHaveAccessibleName(toggleName);
    });

    it('should read as busy, a spinner in place of its glyph, while busy', () => {
      const toggle = toggleOf({ busy: true });

      expect(toggle).toHaveAttribute('aria-busy', 'true');
      expect(pendingSpinnerOf(toggle)).not.toBeNull();
      expect(toggle.querySelectorAll('svg')).toHaveLength(1);
    });

    it('should draw its glyph and no spinner while not busy', () => {
      const toggle = toggleOf();

      expect(pendingSpinnerOf(toggle)).toBeNull();
      expect(glyphClasses(toggle)).toEqual([expect.stringContaining(glyphClass)]);
    });
  });
}
