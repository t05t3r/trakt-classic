import type { Snippet } from 'svelte';

type MenuCheckboxRowFrame = {
  onToggle: () => void;
  // Drawn in a column of its own before the label.
  glyph?: Snippet;
  children: Snippet;
};

type MenuCheckboxRowState =
  | {
      role?: 'checkbox';
      // `'unknown'` while the state loads: a spinner, read as disabled.
      checked: boolean | 'unknown';
    }
  // For a row that acts and closes rather than toggling, marked by its colour alone.
  | { role: 'button'; checked: boolean };

export type MenuCheckboxRowProps = MenuCheckboxRowFrame & MenuCheckboxRowState;
