import type { Snippet } from 'svelte';

export type IconToggleProps = {
  label: string;
  pressed: boolean;
  onToggle: () => void;
  // The glyph, which shows the state itself: a pressed toggle keeps its resting colour.
  children: Snippet;
};
