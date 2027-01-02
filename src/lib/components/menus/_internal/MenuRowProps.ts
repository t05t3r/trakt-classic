import type { Snippet } from 'svelte';

export type MenuRowProps = {
  // Colours the row; the control around it says the state.
  checked?: boolean;
  // Drawn in a column of its own before the label, so every label starts alike.
  glyph?: Snippet;
  // `dropdown` is a dropdown menu's row, `nav` a header menu's taller one.
  variant?: 'dropdown' | 'nav';
  children: Snippet;
  // Drawn at the row's end, after the label.
  end?: Snippet;
};
