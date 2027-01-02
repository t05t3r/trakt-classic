import type { Snippet } from 'svelte';
import type { MenuCheckState } from './MenuCheckState.ts';

export type MenuCheckboxRowProps = {
  // `'unknown'` while the state loads: a spinner, read as disabled.
  checked: MenuCheckState;
  onToggle: () => void;
  // Drawn in a column of its own before the label.
  glyph?: Snippet;
  children: Snippet;
  // `'button'` for a row that acts and closes rather than toggling.
  role?: 'checkbox' | 'button';
};
